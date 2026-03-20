import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createAdminClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/utils'
import { calcDailyBudget } from '@/lib/transform/points'

const SetupSchema = z.object({
  current_weight_lbs:       z.number().min(50).max(999),
  goal_weight_lbs:          z.number().min(50).max(999).nullable().optional(),
  height_inches:            z.number().int().min(36).max(108).nullable().optional(),
  birth_year:               z.number().int().min(1900).max(new Date().getFullYear() - 10).nullable().optional(),
  sex:                      z.enum(['male', 'female', 'other']).default('other'),
  activity_level:           z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']).default('moderate'),
  is_challenge_participant: z.boolean().default(false),
})

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: unknown
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const parsed = SetupSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 422 })
  }

  const data = parsed.data
  const daily_points_budget = calcDailyBudget(
    data.current_weight_lbs,
    data.activity_level,
    data.sex
  )

  const supabase = createAdminClient()

  const { error } = await supabase.from('user_health_profiles').upsert({
    viewer_id: user.id,
    current_weight_lbs: data.current_weight_lbs,
    goal_weight_lbs: data.goal_weight_lbs ?? null,
    height_inches: data.height_inches ?? null,
    birth_year: data.birth_year ?? null,
    sex: data.sex,
    activity_level: data.activity_level,
    daily_points_budget,
    is_challenge_participant: data.is_challenge_participant,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'viewer_id' })

  if (error) {
    console.error('[transform/setup] upsert error', error)
    return NextResponse.json({ error: 'Failed to save profile' }, { status: 500 })
  }

  // Also insert a baseline weigh-in if this is first setup
  const { count } = await supabase
    .from('weigh_ins')
    .select('id', { count: 'exact', head: true })
    .eq('viewer_id', user.id)

  if (count === 0) {
    await supabase.from('weigh_ins').insert({
      viewer_id: user.id,
      weight_lbs: data.current_weight_lbs,
      notes: 'Starting weight',
      logged_date: new Date().toISOString().split('T')[0],
    })
  }

  return NextResponse.json({ daily_points_budget })
}
