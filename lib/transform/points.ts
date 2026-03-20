// Points formula — mirrors calc_points() DB function exactly
// Use this client-side for live previews; DB function is authoritative on insert

export function calcPoints(
  calories: number,
  satFatG: number,
  sugarG: number,
  proteinG: number
): number {
  return Math.max(0, Math.round(calories / 33 + satFatG / 9 + sugarG / 3.6 - proteinG / 10.9))
}

// Daily budget — mirrors calc_daily_budget() DB function
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
export type Sex = 'male' | 'female' | 'other'

const ACTIVITY_BONUS: Record<ActivityLevel, number> = {
  sedentary: 0,
  light: 2,
  moderate: 4,
  active: 6,
  very_active: 8,
}

const SEX_BONUS: Record<Sex, number> = {
  male: 6,
  female: 0,
  other: 3,
}

export function calcDailyBudget(
  weightLbs: number,
  activity: ActivityLevel,
  sex: Sex
): number {
  return Math.max(
    26,
    Math.floor(weightLbs / 10) + ACTIVITY_BONUS[activity] + SEX_BONUS[sex]
  )
}

// Scale macros by servings multiplier before calling calcPoints
export function scaleAndCalcPoints(
  macrosPer100g: { calories: number; satFatG: number; sugarG: number; proteinG: number },
  servings: number
): number {
  return calcPoints(
    Math.round(macrosPer100g.calories * servings),
    macrosPer100g.satFatG * servings,
    macrosPer100g.sugarG * servings,
    macrosPer100g.proteinG * servings
  )
}

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sedentary (desk job, little exercise)',
  light: 'Light (1–3 days/week exercise)',
  moderate: 'Moderate (3–5 days/week exercise)',
  active: 'Active (6–7 days/week exercise)',
  very_active: 'Very active (physical job + daily exercise)',
}
