import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { CharacterCreatorClient } from './character-creator-client'
import type { Item, Equipment } from '@/lib/quest/items'
import type { Profile } from '@/types/database'
import { xpToLevel } from '@/lib/quest/unlock-check'

// Must match 20260322000005_dev_seed.sql
const DEV_GUEST_ID = '00000000-0000-0000-0000-000000000099'

export const metadata = { title: 'Character — ChefHub Quest' }

export default async function CharacterPage() {
  if (process.env.NEXT_PUBLIC_QUEST_ENABLED !== 'true') redirect('/dashboard')

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Dev guest fallback — load real inventory/equipment for the seeded dev-guest profile
  if (!user && process.env.NODE_ENV === 'development') {
    const admin = createAdminClient()
    const DEV_PROFILE: Pick<Profile, 'id' | 'display_name' | 'username' | 'avatar_url'> = {
      id: DEV_GUEST_ID,
      display_name: 'Dev Guest',
      username: 'devguest',
      avatar_url: null,
    }
    const [{ data: allItems }, { data: xpRows }, { data: inventoryRows }, { data: equipmentRow }] = await Promise.all([
      supabase.from('items').select('id, slug, name, description, category, rarity, unlock_technique, unlock_xp_level, unlock_quest_streak, css_value, icon, sort_order').order('category').order('sort_order'),
      admin.from('xp_ledger').select('amount').eq('viewer_id', DEV_GUEST_ID),
      admin.from('player_inventory').select('item_id').eq('viewer_id', DEV_GUEST_ID),
      admin.from('player_equipment').select('knife_item_id, cookware_item_id, tool_item_id, appliance_item_id, apron_item_id, seasonal_item_id').eq('viewer_id', DEV_GUEST_ID).single(),
    ])
    const totalXp = (xpRows ?? []).reduce((s, r) => s + (r.amount ?? 0), 0)
    const inventoryItemIds = (inventoryRows ?? []).map(r => r.item_id)
    let equipment: Equipment | null = null
    if (equipmentRow && allItems) {
      const itemMap = Object.fromEntries((allItems ?? []).map(i => [i.id, i]))
      equipment = {
        knife_item_id:      equipmentRow.knife_item_id,
        cookware_item_id:   equipmentRow.cookware_item_id,
        tool_item_id:       equipmentRow.tool_item_id,
        appliance_item_id:  equipmentRow.appliance_item_id,
        apron_item_id:      equipmentRow.apron_item_id,
        seasonal_item_id:   equipmentRow.seasonal_item_id,
        knife:     equipmentRow.knife_item_id     ? itemMap[equipmentRow.knife_item_id]     as Item : null,
        cookware:  equipmentRow.cookware_item_id  ? itemMap[equipmentRow.cookware_item_id]  as Item : null,
        tool:      equipmentRow.tool_item_id      ? itemMap[equipmentRow.tool_item_id]      as Item : null,
        appliance: equipmentRow.appliance_item_id ? itemMap[equipmentRow.appliance_item_id] as Item : null,
        apron:     equipmentRow.apron_item_id     ? itemMap[equipmentRow.apron_item_id]     as Item : null,
        seasonal:  equipmentRow.seasonal_item_id  ? itemMap[equipmentRow.seasonal_item_id]  as Item : null,
      }
    }
    return (
      <CharacterCreatorClient
        profile={DEV_PROFILE}
        items={(allItems ?? []) as Item[]}
        inventoryItemIds={inventoryItemIds}
        equipment={equipment}
        totalXp={totalXp}
        questStreak={0}
      />
    )
  }

  if (!user) redirect('/sign-in')

  const [
    { data: profile },
    { data: allItems },
    { data: xpRows },
    { data: inventoryRows },
    { data: equipmentRow },
    { data: streakRows },
  ] = await Promise.all([
    supabase.from('profiles').select('id, display_name, username, avatar_url').eq('id', user.id).single(),
    supabase.from('items').select('id, slug, name, description, category, rarity, unlock_technique, unlock_xp_level, unlock_quest_streak, css_value, icon, sort_order').order('category').order('sort_order'),
    supabase.from('xp_ledger').select('amount').eq('viewer_id', user.id),
    supabase.from('player_inventory').select('item_id').eq('viewer_id', user.id),
    supabase.from('player_equipment').select('knife_item_id, cookware_item_id, tool_item_id, appliance_item_id, apron_item_id, seasonal_item_id').eq('viewer_id', user.id).single(),
    supabase.from('quest_progress').select('quest_date').eq('viewer_id', user.id).order('quest_date', { ascending: false }).limit(30),
  ])

  if (!profile) redirect('/sign-in')

  const totalXp = (xpRows ?? []).reduce((s, r) => s + (r.amount ?? 0), 0)
  const inventoryItemIds = (inventoryRows ?? []).map(r => r.item_id)

  // Compute streak
  const dates = [...new Set((streakRows ?? []).map(r => r.quest_date))].sort().reverse()
  let streak = 0
  const today = new Date().toISOString().split('T')[0]
  let cursor = today
  for (const d of dates) {
    if (d === cursor) {
      streak++
      const prev = new Date(cursor)
      prev.setDate(prev.getDate() - 1)
      cursor = prev.toISOString().split('T')[0]
    } else break
  }

  // Resolve equipment items
  let equipment: Equipment | null = null
  if (equipmentRow) {
    const itemsMap = Object.fromEntries((allItems ?? []).map(i => [i.id, i]))
    equipment = {
      knife_item_id:      equipmentRow.knife_item_id,
      cookware_item_id:   equipmentRow.cookware_item_id,
      tool_item_id:       equipmentRow.tool_item_id,
      appliance_item_id:  equipmentRow.appliance_item_id,
      apron_item_id:      equipmentRow.apron_item_id,
      seasonal_item_id:   equipmentRow.seasonal_item_id,
      knife:     equipmentRow.knife_item_id     ? itemsMap[equipmentRow.knife_item_id]     as Item : null,
      cookware:  equipmentRow.cookware_item_id  ? itemsMap[equipmentRow.cookware_item_id]  as Item : null,
      tool:      equipmentRow.tool_item_id      ? itemsMap[equipmentRow.tool_item_id]      as Item : null,
      appliance: equipmentRow.appliance_item_id ? itemsMap[equipmentRow.appliance_item_id] as Item : null,
      apron:     equipmentRow.apron_item_id     ? itemsMap[equipmentRow.apron_item_id]     as Item : null,
      seasonal:  equipmentRow.seasonal_item_id  ? itemsMap[equipmentRow.seasonal_item_id]  as Item : null,
    }
  }

  return (
    <CharacterCreatorClient
      profile={profile}
      items={(allItems ?? []) as Item[]}
      inventoryItemIds={inventoryItemIds}
      equipment={equipment}
      totalXp={totalXp}
      questStreak={streak}
    />
  )
}
