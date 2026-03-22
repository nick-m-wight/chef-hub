// DEV ONLY — never runs in production
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

if (process.env.NODE_ENV === 'production') {
  throw new Error('Dev quest route loaded in production — this should never happen')
}

const Schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('set_level'), level: z.number().int().min(1).max(60) }),
  z.object({ action: z.literal('grant_items'), category: z.enum(['knife','cookware','tool','appliance','apron','seasonal','all']) }),
  z.object({ action: z.literal('clear_inventory') }),
  z.object({ action: z.literal('clear_equipment') }),
  z.object({ action: z.literal('full_reset') }),
])

function levelToXp(level: number): number {
  return Math.pow(level - 1, 2) * 100
}

export async function POST(req: Request) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = Schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { action } = parsed.data

  if (action === 'set_level') {
    const targetXp = levelToXp(parsed.data.level)
    // Clear existing XP and insert a single authoritative row
    await supabase.from('xp_ledger').delete().eq('viewer_id', user.id).eq('source', 'dev_panel')
    const { error } = await supabase.from('xp_ledger').insert({
      viewer_id: user.id,
      xp_type: 'platform',
      chef_id: null,
      amount: targetXp,
      source: 'dev_panel',
    })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true, xp: targetXp, level: parsed.data.level })
  }

  if (action === 'grant_items') {
    const query = supabase.from('items').select('id')
    if (parsed.data.category !== 'all') {
      query.eq('category', parsed.data.category)
    }
    const { data: items, error: itemsErr } = await query
    if (itemsErr) return NextResponse.json({ error: itemsErr.message }, { status: 500 })

    if (!items || items.length === 0) return NextResponse.json({ ok: true, granted: 0 })

    const rows = items.map(i => ({ viewer_id: user.id, item_id: i.id }))
    const { error } = await supabase
      .from('player_inventory')
      .upsert(rows, { onConflict: 'viewer_id,item_id', ignoreDuplicates: true })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true, granted: items.length })
  }

  if (action === 'clear_inventory') {
    const { error } = await supabase.from('player_inventory').delete().eq('viewer_id', user.id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  }

  if (action === 'clear_equipment') {
    const { error } = await supabase
      .from('player_equipment')
      .upsert({
        viewer_id: user.id,
        knife_item_id: null,
        cookware_item_id: null,
        tool_item_id: null,
        appliance_item_id: null,
        apron_item_id: null,
        seasonal_item_id: null,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'viewer_id' })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  }

  if (action === 'full_reset') {
    await Promise.all([
      supabase.from('player_inventory').delete().eq('viewer_id', user.id),
      supabase.from('player_equipment').delete().eq('viewer_id', user.id),
      supabase.from('xp_ledger').delete().eq('viewer_id', user.id).eq('source', 'dev_panel'),
      supabase.from('quest_progress').delete().eq('viewer_id', user.id),
    ])
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
