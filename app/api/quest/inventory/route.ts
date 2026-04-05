import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// GET /api/quest/inventory — current viewer's unlocked items
export async function GET() {
  if (process.env.NEXT_PUBLIC_QUEST_ENABLED !== 'true') {
    return NextResponse.json({ error: 'Coming soon' }, { status: 503 })
  }
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ inventory: [] })
  }

  const { data, error } = await supabase
    .from('player_inventory')
    .select('item_id, unlocked_at, item:items(id, slug, name, description, category, rarity, unlock_xp_level, unlock_quest_streak, css_value, icon, sort_order)')
    .eq('viewer_id', user.id)
    .order('unlocked_at', { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ inventory: data ?? [] })
}
