// DEV ONLY — never runs in production
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

if (process.env.NODE_ENV === 'production') {
  throw new Error('Dev quest route loaded in production — this should never happen')
}

// Seeded in 20260322000005_dev_seed.sql — used when no auth session exists
const DEV_GUEST_ID = '00000000-0000-0000-0000-000000000099'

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

  // Use service role client so we can write on behalf of the dev guest (no RLS)
  const admin = createAdminClient()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // In dev mode, fall back to the seeded dev-guest profile when not signed in
  const viewerId = user?.id ?? DEV_GUEST_ID

  const body = await req.json()
  const parsed = Schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { action } = parsed.data

  if (action === 'set_level') {
    const targetXp = levelToXp(parsed.data.level)
    await admin.from('xp_ledger').delete().eq('viewer_id', viewerId).eq('source', 'dev_panel')
    if (targetXp > 0) {
      // xp_ledger has CHECK (amount > 0 AND amount <= 1000) — chunk large values
      const MAX_PER_ROW = 1000
      const rows = []
      let remaining = targetXp
      while (remaining > 0) {
        const chunk = Math.min(remaining, MAX_PER_ROW)
        rows.push({ viewer_id: viewerId, xp_type: 'platform' as const, chef_id: null, amount: chunk, source: 'dev_panel' })
        remaining -= chunk
      }
      const { error } = await admin.from('xp_ledger').insert(rows)
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    }
    return NextResponse.json({ ok: true, xp: targetXp, level: parsed.data.level })
  }

  if (action === 'grant_items') {
    const query = admin.from('items').select('id')
    if (parsed.data.category !== 'all') {
      query.eq('category', parsed.data.category)
    }
    const { data: items, error: itemsErr } = await query
    if (itemsErr) return NextResponse.json({ error: itemsErr.message }, { status: 500 })

    if (!items || items.length === 0) return NextResponse.json({ ok: true, granted: 0 })

    const rows = items.map(i => ({ viewer_id: viewerId, item_id: i.id }))
    const { error } = await admin
      .from('player_inventory')
      .upsert(rows, { onConflict: 'viewer_id,item_id', ignoreDuplicates: true })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true, granted: items.length })
  }

  if (action === 'clear_inventory') {
    const { error } = await admin.from('player_inventory').delete().eq('viewer_id', viewerId)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  }

  if (action === 'clear_equipment') {
    const { error } = await admin
      .from('player_equipment')
      .upsert({
        viewer_id: viewerId,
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
      admin.from('player_inventory').delete().eq('viewer_id', viewerId),
      admin.from('player_equipment').delete().eq('viewer_id', viewerId),
      admin.from('xp_ledger').delete().eq('viewer_id', viewerId).eq('source', 'dev_panel'),
      admin.from('quest_progress').delete().eq('viewer_id', viewerId),
    ])
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
