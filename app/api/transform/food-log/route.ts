import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createAdminClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/utils'
import { calcPoints } from '@/lib/transform/points'

const FoodLogSchema = z.object({
  logged_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  meal_type:   z.enum(['breakfast', 'lunch', 'dinner', 'snack']).default('snack'),
  // source — one of these two
  recipe_id:   z.string().uuid().nullable().optional(),
  food_name:   z.string().max(200).nullable().optional(),
  usda_fdc_id: z.string().nullable().optional(),
  servings:    z.number().min(0.1).max(50).default(1),
  // macros per single serving (100g for USDA items; per-recipe-serving for recipes)
  calories:    z.number().int().min(0),
  protein_g:   z.number().min(0),
  fat_g:       z.number().min(0),
  sat_fat_g:   z.number().min(0),
  sugar_g:     z.number().min(0),
  fiber_g:     z.number().min(0).optional().default(0),
})

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: unknown
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const parsed = FoodLogSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 422 })
  }

  const d = parsed.data

  // Verify the user has a health profile before allowing food logging
  const supabase = createAdminClient()
  const { data: profile } = await supabase
    .from('user_health_profiles')
    .select('viewer_id')
    .eq('viewer_id', user.id)
    .single()

  if (!profile) {
    return NextResponse.json({ error: 'Complete your profile setup first' }, { status: 400 })
  }

  // Scale macros by servings and compute points
  const scaledCalories = Math.round(d.calories * d.servings)
  const scaledSatFat   = d.sat_fat_g * d.servings
  const scaledSugar    = d.sugar_g * d.servings
  const scaledProtein  = d.protein_g * d.servings
  const points = calcPoints(scaledCalories, scaledSatFat, scaledSugar, scaledProtein)

  const { data, error } = await supabase
    .from('food_logs')
    .insert({
      viewer_id:   user.id,
      logged_date: d.logged_date,
      meal_type:   d.meal_type,
      recipe_id:   d.recipe_id ?? null,
      food_name:   d.food_name ?? null,
      usda_fdc_id: d.usda_fdc_id ?? null,
      servings:    d.servings,
      calories:    scaledCalories,
      protein_g:   Math.round(d.protein_g * d.servings * 10) / 10,
      fat_g:       Math.round(d.fat_g * d.servings * 10) / 10,
      sat_fat_g:   Math.round(scaledSatFat * 10) / 10,
      sugar_g:     Math.round(scaledSugar * 10) / 10,
      fiber_g:     Math.round((d.fiber_g ?? 0) * d.servings * 10) / 10,
      points,
    })
    .select('id, points')
    .single()

  if (error) {
    console.error('[transform/food-log] insert error', error)
    return NextResponse.json({ error: 'Failed to log food' }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}
