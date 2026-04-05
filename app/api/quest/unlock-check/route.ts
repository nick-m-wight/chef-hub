import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { xpToLevel } from '@/lib/quest/unlock-check'
import { canUnlock } from '@/lib/quest/unlock-check'

// POST /api/quest/unlock-check
// Evaluates all items the viewer can now unlock based on current XP/streak,
// writes missing ones to player_inventory, returns newly unlocked items.
export async function POST() {
  if (process.env.NEXT_PUBLIC_QUEST_ENABLED !== 'true') {
    return NextResponse.json({ error: 'Coming soon' }, { status: 503 })
  }
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Get total XP and quest streak
  const [{ data: xpRows }, { data: streakRows }] = await Promise.all([
    supabase
      .from('xp_ledger')
      .select('amount')
      .eq('viewer_id', user.id),
    supabase
      .from('quest_progress')
      .select('quest_date')
      .eq('viewer_id', user.id)
      .order('quest_date', { ascending: false })
      .limit(30),
  ])

  const totalXp = (xpRows ?? []).reduce((s, r) => s + (r.amount ?? 0), 0)
  const level = xpToLevel(totalXp)
  const streak = computeStreak(streakRows ?? [])

  // Get all items and viewer's existing inventory
  const [{ data: allItems }, { data: owned }] = await Promise.all([
    supabase.from('items').select('id, slug, name, description, category, rarity, unlock_technique, unlock_xp_level, unlock_quest_streak, css_value, icon, sort_order'),
    supabase.from('player_inventory').select('item_id').eq('viewer_id', user.id),
  ])

  const ownedSet = new Set((owned ?? []).map(r => r.item_id))
  const items = allItems ?? []

  const toUnlock = items.filter(item =>
    !ownedSet.has(item.id) && canUnlock(item as Parameters<typeof canUnlock>[0], level, streak)
  )

  if (toUnlock.length > 0) {
    const admin = createAdminClient()
    await admin
      .from('player_inventory')
      .upsert(
        toUnlock.map(item => ({ viewer_id: user.id, item_id: item.id })),
        { onConflict: 'viewer_id,item_id', ignoreDuplicates: true }
      )
  }

  return NextResponse.json({ newlyUnlocked: toUnlock, level, streak })
}

// Count consecutive days with at least one quest completion
function computeStreak(rows: { quest_date: string }[]): number {
  if (!rows.length) return 0
  const dates = [...new Set(rows.map(r => r.quest_date))].sort().reverse()
  let streak = 0
  const today = new Date().toISOString().split('T')[0]
  let cursor = today
  for (const d of dates) {
    if (d === cursor) {
      streak++
      const prev = new Date(cursor)
      prev.setDate(prev.getDate() - 1)
      cursor = prev.toISOString().split('T')[0]
    } else {
      break
    }
  }
  return streak
}
