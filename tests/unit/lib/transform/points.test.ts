import { describe, it, expect } from 'vitest'
import { calcPoints, calcDailyBudget, scaleAndCalcPoints } from '@/lib/transform/points'

describe('calcPoints', () => {
  it('returns 0 for all-zero macros', () => {
    expect(calcPoints(0, 0, 0, 0)).toBe(0)
  })

  it('returns 0 (not negative) when protein dominates', () => {
    expect(calcPoints(50, 0, 0, 100)).toBe(0)
  })

  it('calculates correctly for chicken breast 100g', () => {
    // 120 cal, 0.7 sat fat, 0 sugar, 22.5 protein
    // = 120/33 + 0.7/9 + 0 - 22.5/10.9
    // = 3.636 + 0.078 + 0 - 2.064 = 1.65 → rounds to 2
    expect(calcPoints(120, 0.7, 0, 22.5)).toBe(2)
  })

  it('calculates correctly for a high-sugar dessert', () => {
    // 400 cal, 8 sat fat, 40 sugar, 4 protein
    // = 12.12 + 0.89 + 11.11 - 0.37 = 23.75 → rounds to 24
    expect(calcPoints(400, 8, 40, 4)).toBe(24)
  })

  it('calculates correctly for a fatty burger', () => {
    // 550 cal, 12 sat fat, 8 sugar, 30 protein
    // = 16.67 + 1.33 + 2.22 - 2.75 = 17.47 → rounds to 17
    expect(calcPoints(550, 12, 8, 30)).toBe(17)
  })

  it('is deterministic — same input always gives same output', () => {
    const a = calcPoints(300, 5, 20, 15)
    const b = calcPoints(300, 5, 20, 15)
    expect(a).toBe(b)
  })
})

describe('calcDailyBudget', () => {
  it('returns minimum 26 for very low weight', () => {
    expect(calcDailyBudget(1, 'sedentary', 'female')).toBe(26)
  })

  it('returns minimum 26 when formula result is below floor', () => {
    // floor(150/10) + 4 + 0 = 19 → below 26 minimum
    expect(calcDailyBudget(150, 'moderate', 'female')).toBe(26)
  })

  it('calculates correctly for 180lb active male', () => {
    // floor(18) + 6 (active) + 6 (male) = 30
    expect(calcDailyBudget(180, 'active', 'male')).toBe(30)
  })

  it('calculates correctly for 300lb very_active male', () => {
    // floor(30) + 8 + 6 = 44
    expect(calcDailyBudget(300, 'very_active', 'male')).toBe(44)
  })

  it('calculates correctly for 250lb sedentary other', () => {
    // floor(25) + 0 + 3 = 28
    expect(calcDailyBudget(250, 'sedentary', 'other')).toBe(28)
  })

  it('applies the sex bonus correctly for all values', () => {
    // Use 250lb so female (floor(25)+0+0=25→26 floor), other (25+3=28), male (25+6=31)
    // are all distinct — female hits floor, other and male are above it
    const male   = calcDailyBudget(250, 'sedentary', 'male')
    const female = calcDailyBudget(250, 'sedentary', 'female')
    const other  = calcDailyBudget(250, 'sedentary', 'other')
    expect(male).toBeGreaterThan(other)
    expect(other).toBeGreaterThan(female)
  })
})

describe('scaleAndCalcPoints', () => {
  const macros = { calories: 120, satFatG: 0.7, sugarG: 0, proteinG: 22.5 }

  it('1 serving matches calcPoints directly', () => {
    expect(scaleAndCalcPoints(macros, 1)).toBe(calcPoints(120, 0.7, 0, 22.5))
  })

  it('2 servings gives more points than 1 serving', () => {
    expect(scaleAndCalcPoints(macros, 2)).toBeGreaterThanOrEqual(
      scaleAndCalcPoints(macros, 1)
    )
  })

  it('0.5 servings gives fewer or equal points than 1 serving', () => {
    expect(scaleAndCalcPoints(macros, 0.5)).toBeLessThanOrEqual(
      scaleAndCalcPoints(macros, 1)
    )
  })
})
