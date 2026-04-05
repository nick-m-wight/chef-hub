import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  if (process.env.NEXT_PUBLIC_QUEST_ENABLED !== 'true') {
    return NextResponse.json({ error: 'Coming soon' }, { status: 503 })
  }
  const supabase = await createClient()

  const today = new Date().toISOString().slice(0, 10)

  const { data, error } = await supabase
    .from('daily_quests')
    .select('id, quest_key, title, description, xp_reward, platform_points')
    .eq('quest_date', today)
    .eq('is_active', true)
    .order('xp_reward', { ascending: false })

  if (error) {
    return NextResponse.json({ error: 'Failed to load daily quests' }, { status: 500 })
  }

  return NextResponse.json({ quests: data ?? [] })
}
