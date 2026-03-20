import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createAdminClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/utils'
import { calcPoints } from '@/lib/transform/points'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  let body: unknown
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const parsed = z.object({ servings: z.number().min(0.1).max(50) }).safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid servings' }, { status: 422 })

  const newServings = parsed.data.servings
  const supabase = createAdminClient()

  // Fetch existing entry to derive per-unit macros
  const { data: existing, error: fetchError } = await supabase
    .from('food_logs')
    .select('viewer_id, servings, calories, protein_g, fat_g, sat_fat_g, sugar_g, fiber_g')
    .eq('id', id)
    .single()

  if (fetchError || !existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (existing.viewer_id !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  // Derive per-unit macros by dividing out the old servings
  const oldS = existing.servings ?? 1
  const perUnit = {
    calories:  (existing.calories  ?? 0) / oldS,
    protein_g: (existing.protein_g ?? 0) / oldS,
    fat_g:     (existing.fat_g     ?? 0) / oldS,
    sat_fat_g: (existing.sat_fat_g ?? 0) / oldS,
    sugar_g:   (existing.sugar_g   ?? 0) / oldS,
    fiber_g:   (existing.fiber_g   ?? 0) / oldS,
  }

  const newCalories  = Math.round(perUnit.calories  * newServings)
  const newProtein   = Math.round(perUnit.protein_g  * newServings * 10) / 10
  const newFat       = Math.round(perUnit.fat_g      * newServings * 10) / 10
  const newSatFat    = Math.round(perUnit.sat_fat_g  * newServings * 10) / 10
  const newSugar     = Math.round(perUnit.sugar_g    * newServings * 10) / 10
  const newFiber     = Math.round(perUnit.fiber_g    * newServings * 10) / 10
  const newPoints    = calcPoints(newCalories, newSatFat, newSugar, newProtein)

  const { error: updateError } = await supabase
    .from('food_logs')
    .update({
      servings:  newServings,
      calories:  newCalories,
      protein_g: newProtein,
      fat_g:     newFat,
      sat_fat_g: newSatFat,
      sugar_g:   newSugar,
      fiber_g:   newFiber,
      points:    newPoints,
    })
    .eq('id', id)

  if (updateError) {
    console.error('[transform/food-log/patch] error', updateError)
    return NextResponse.json({ error: 'Failed to update entry' }, { status: 500 })
  }

  return NextResponse.json({ servings: newServings, points: newPoints })
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const supabase = createAdminClient()

  const { error } = await supabase
    .from('food_logs')
    .delete()
    .eq('id', id)
    .eq('viewer_id', user.id) // RLS + belt-and-suspenders

  if (error) {
    console.error('[transform/food-log/delete] error', error)
    return NextResponse.json({ error: 'Failed to delete entry' }, { status: 500 })
  }

  return new NextResponse(null, { status: 204 })
}
