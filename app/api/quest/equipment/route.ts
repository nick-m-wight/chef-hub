import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const DEV_GUEST_ID = '00000000-0000-0000-0000-000000000099'

// GET /api/quest/equipment — current viewer's equipped items
export async function GET() {
  if (process.env.NEXT_PUBLIC_QUEST_ENABLED !== 'true') {
    return NextResponse.json({ error: 'Coming soon' }, { status: 503 })
  }
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ equipment: null })
  }

  const { data, error } = await supabase
    .from('player_equipment')
    .select('knife_item_id, cookware_item_id, tool_item_id, appliance_item_id, apron_item_id, seasonal_item_id')
    .eq('viewer_id', user.id)
    .single()

  if (error && error.code !== 'PGRST116') {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Resolve item details for each slot
  if (!data) return NextResponse.json({ equipment: null })

  const itemIds = [data.knife_item_id, data.cookware_item_id, data.tool_item_id, data.appliance_item_id, data.apron_item_id, data.seasonal_item_id].filter(Boolean) as string[]
  const { data: items } = itemIds.length > 0
    ? await supabase
        .from('items')
        .select('id, slug, name, description, category, rarity, unlock_technique, css_value, icon')
        .in('id', itemIds)
    : { data: [] }

  const itemMap = Object.fromEntries((items ?? []).map(i => [i.id, i]))

  return NextResponse.json({
    equipment: {
      ...data,
      knife:     data.knife_item_id      ? itemMap[data.knife_item_id]      : null,
      cookware:  data.cookware_item_id   ? itemMap[data.cookware_item_id]   : null,
      tool:      data.tool_item_id       ? itemMap[data.tool_item_id]       : null,
      appliance: data.appliance_item_id  ? itemMap[data.appliance_item_id]  : null,
      apron:     data.apron_item_id      ? itemMap[data.apron_item_id]      : null,
      seasonal:  data.seasonal_item_id   ? itemMap[data.seasonal_item_id]   : null,
    }
  })
}

const EquipSchema = z.object({
  knife_item_id:      z.string().uuid().nullable().optional(),
  cookware_item_id:   z.string().uuid().nullable().optional(),
  tool_item_id:       z.string().uuid().nullable().optional(),
  appliance_item_id:  z.string().uuid().nullable().optional(),
  apron_item_id:      z.string().uuid().nullable().optional(),
  seasonal_item_id:   z.string().uuid().nullable().optional(),
})

// POST /api/quest/equipment — upsert equipment slots
export async function POST(req: Request) {
  if (process.env.NEXT_PUBLIC_QUEST_ENABLED !== 'true') {
    return NextResponse.json({ error: 'Coming soon' }, { status: 503 })
  }
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const isDev = process.env.NODE_ENV === 'development'
  if (!user && !isDev) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const viewerId = user?.id ?? DEV_GUEST_ID
  const db = user ? supabase : createAdminClient()

  const body = await req.json()
  const parsed = EquipSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  // Verify viewer owns each item being equipped
  const itemIds = Object.values(parsed.data).filter(Boolean) as string[]
  if (itemIds.length > 0) {
    const { data: owned } = await db
      .from('player_inventory')
      .select('item_id')
      .eq('viewer_id', viewerId)
      .in('item_id', itemIds)

    const ownedSet = new Set((owned ?? []).map(r => r.item_id))
    const unauthorized = itemIds.find(id => !ownedSet.has(id))
    if (unauthorized) {
      return NextResponse.json({ error: 'Item not in inventory' }, { status: 403 })
    }
  }

  const { error } = await db
    .from('player_equipment')
    .upsert(
      { viewer_id: viewerId, ...parsed.data, updated_at: new Date().toISOString() },
      { onConflict: 'viewer_id' }
    )

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
