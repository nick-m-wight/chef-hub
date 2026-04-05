import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  if (process.env.NEXT_PUBLIC_QUEST_ENABLED !== 'true') {
    return NextResponse.json({ error: 'Coming soon' }, { status: 503 })
  }
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const today = new Date().toISOString().slice(0, 10)

  // Today's completed quests
  const { data: progress, error: progressError } = await supabase
    .from('quest_progress')
    .select('quest_key, quest_type, chef_id, xp_earned, completed_at')
    .eq('viewer_id', user.id)
    .eq('quest_date', today)

  if (progressError) {
    return NextResponse.json({ error: 'Failed to load quest progress' }, { status: 500 })
  }

  // Total platform XP
  const { data: xpData, error: xpError } = await supabase
    .from('xp_ledger')
    .select('amount, xp_type, chef_id')
    .eq('viewer_id', user.id)

  if (xpError) {
    return NextResponse.json({ error: 'Failed to load XP' }, { status: 500 })
  }

  const platformXp = (xpData ?? [])
    .filter(r => r.xp_type === 'platform')
    .reduce((sum, r) => sum + r.amount, 0)

  const chefXp: Record<string, number> = {}
  for (const r of xpData ?? []) {
    if (r.xp_type === 'chef_channel' && r.chef_id) {
      chefXp[r.chef_id] = (chefXp[r.chef_id] ?? 0) + r.amount
    }
  }

  const completedToday = new Set((progress ?? []).map(p => p.quest_key))

  return NextResponse.json({
    completedToday: [...completedToday],
    platformXp,
    chefXp,
    level: xpToLevel(platformXp),
  })
}

function xpToLevel(xp: number): number {
  // Simple level curve: level = floor(sqrt(xp / 100)) + 1, capped at 60
  return Math.min(60, Math.floor(Math.sqrt(xp / 100)) + 1)
}
