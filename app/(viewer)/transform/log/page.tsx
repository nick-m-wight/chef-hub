export const dynamic = 'force-dynamic'

import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth/utils'
import { createAdminClient } from '@/lib/supabase/server'
import { FoodLogClient } from './food-log-client'

export const metadata = { title: 'Log Food — ChefHub Transform' }

export default async function FoodLogPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in')

  const supabase = createAdminClient()
  const today = new Date().toISOString().split('T')[0]

  const [{ data: profile }, { data: todayLogs }, { data: chefRecipes }] = await Promise.all([
    supabase
      .from('user_health_profiles')
      .select('daily_points_budget')
      .eq('viewer_id', user.id)
      .single(),
    supabase
      .from('food_logs')
      .select('id, meal_type, food_name, recipe_id, usda_fdc_id, servings, calories, protein_g, fat_g, sat_fat_g, sugar_g, fiber_g, points, created_at')
      .eq('viewer_id', user.id)
      .eq('logged_date', today)
      .order('created_at', { ascending: true }),
    // Recipes with nutrition data that the user can log
    supabase
      .from('recipes')
      .select('id, title, cuisine, calories_per_serving, protein_g_per_serving, fat_g_per_serving, sat_fat_g_per_serving, sugar_g_per_serving, fiber_g_per_serving, points_per_serving')
      .not('calories_per_serving', 'is', null)
      .not('published_at', 'is', null)
      .eq('access', 'free')
      .order('title', { ascending: true })
      .limit(100),
  ])

  if (!profile) redirect('/transform/setup')

  return (
    <FoodLogClient
      budget={profile.daily_points_budget}
      initialLogs={todayLogs ?? []}
      today={today}
      chefRecipes={chefRecipes ?? []}
    />
  )
}
