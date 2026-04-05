import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// GET /api/quest/items — full items catalog (public, no auth required)
export async function GET() {
  if (process.env.NEXT_PUBLIC_QUEST_ENABLED !== 'true') {
    return NextResponse.json({ error: 'Coming soon' }, { status: 503 })
  }
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('items')
    .select('id, slug, name, description, category, rarity, unlock_technique, unlock_xp_level, unlock_quest_streak, css_value, icon, sort_order')
    .order('category')
    .order('sort_order')

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ items: data ?? [] })
}
