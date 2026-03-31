import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { stripe } from '@/lib/stripe/client'
import { chefTransferAmount, platformFeeAmount } from '@/lib/stripe/products'
import { getCurrentUser } from '@/lib/auth/utils'
import { createAdminClient } from '@/lib/supabase/server'
import { isRateLimited } from '@/lib/utils/rate-limit'

const itemSchema = z.object({
  merch_id: z.string().uuid(),
  qty: z.number().int().positive().max(99),
})

const schema = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('common'),
    items: z.array(itemSchema).min(1).max(50),
  }),
  z.object({
    mode: z.literal('chef'),
    items: z.array(itemSchema).min(1).max(50),
    chef_id: z.string().uuid(),
  }),
])

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (isRateLimited(`stripe-checkout:${user.id}`, 20, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  let body: unknown
  try { body = await req.json() } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
  }

  const supabase = createAdminClient()
  const { items } = parsed.data
  const merchIds = items.map(i => i.merch_id)

  // Fetch merch rows server-side — never trust client prices
  const { data: merchRows, error: merchErr } = await supabase
    .from('merch')
    .select('id, title, price_cents, chef_id, fulfillment, published_at')
    .in('id', merchIds)
    .not('published_at', 'is', null)

  if (merchErr || !merchRows) {
    return NextResponse.json({ error: 'Failed to load products' }, { status: 500 })
  }

  const merchMap = new Map(merchRows.map(m => [m.id, m]))
  for (const item of items) {
    if (!merchMap.has(item.merch_id)) {
      return NextResponse.json({ error: `Product ${item.merch_id} is unavailable` }, { status: 422 })
    }
  }

  // For chef mode, verify all items belong to the declared chef
  if (parsed.data.mode === 'chef') {
    for (const item of items) {
      if (merchMap.get(item.merch_id)!.chef_id !== parsed.data.chef_id) {
        return NextResponse.json({ error: 'Cart contains items from another chef' }, { status: 422 })
      }
    }
  }

  const totalCents = items.reduce((sum, item) => {
    return sum + merchMap.get(item.merch_id)!.price_cents * item.qty
  }, 0)

  if (totalCents < 50) {
    return NextResponse.json({ error: 'Order total too low' }, { status: 422 })
  }

  try {
    // Create order record
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert({ viewer_id: user.id, total_cents: totalCents })
      .select('id')
      .single()

    if (orderErr || !order) {
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
    }

    const orderItems = items.map(item => {
      const merch = merchMap.get(item.merch_id)!
      return {
        order_id: order.id,
        merch_id: item.merch_id,
        chef_id: merch.chef_id,
        qty: item.qty,
        unit_price_cents: merch.price_cents,
      }
    })

    const { error: itemsErr } = await supabase.from('order_items').insert(orderItems)
    if (itemsErr) {
      await supabase.from('orders').delete().eq('id', order.id)
      return NextResponse.json({ error: 'Failed to create order items' }, { status: 500 })
    }

    let paymentIntent

    if (parsed.data.mode === 'chef') {
      // Single chef — direct charge with transfer_data
      const { data: chef } = await supabase
        .from('chefs')
        .select('stripe_account_id')
        .eq('id', parsed.data.chef_id)
        .single()

      if (!chef?.stripe_account_id) {
        await supabase.from('orders').delete().eq('id', order.id)
        return NextResponse.json({ error: 'Chef has not connected Stripe' }, { status: 422 })
      }

      paymentIntent = await stripe.paymentIntents.create({
        amount: totalCents,
        currency: 'usd',
        application_fee_amount: platformFeeAmount(totalCents, 'merch'),
        transfer_data: { destination: chef.stripe_account_id },
        metadata: {
          mode: 'cart_chef',
          order_id: order.id,
          viewer_id: user.id,
          chef_id: parsed.data.chef_id,
        },
      })
    } else {
      // Common store — platform charge, webhook distributes per chef
      paymentIntent = await stripe.paymentIntents.create({
        amount: totalCents,
        currency: 'usd',
        metadata: {
          mode: 'cart_checkout',
          order_id: order.id,
          viewer_id: user.id,
        },
      })
    }

    await supabase
      .from('orders')
      .update({ stripe_payment_intent_id: paymentIntent.id })
      .eq('id', order.id)

    return NextResponse.json({ clientSecret: paymentIntent.client_secret })
  } catch (err) {
    console.error('[stripe/checkout]', err)
    return NextResponse.json({ error: 'Checkout failed' }, { status: 500 })
  }
}
