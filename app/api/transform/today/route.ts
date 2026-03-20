export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/utils'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createAdminClient()
  const today = new Date().toISOString().split('T')[0]

  const [{ data: profile }, { data: logs }] = await Promise.all([
    supabase
      .from('user_health_profiles')
      .select('daily_points_budget, current_weight_lbs, goal_weight_lbs, is_challenge_participant')
      .eq('viewer_id', user.id)
      .single(),
    supabase
      .from('food_logs')
      .select('id, meal_type, food_name, recipe_id, servings, calories, protein_g, fat_g, points, created_at')
      .eq('viewer_id', user.id)
      .eq('logged_date', today)
      .order('created_at', { ascending: true }),
  ])

  const pointsUsed = (logs ?? []).reduce((sum, l) => sum + l.points, 0)

  return NextResponse.json(
    { profile: profile ?? null, logs: logs ?? [], pointsUsed, today },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
