import { NextRequest, NextResponse } from 'next/server'
import { calcPoints } from '@/lib/transform/points'

// USDA FoodData Central nutrient IDs
const NID_CALORIES = 1008
const NID_PROTEIN  = 1003
const NID_FAT      = 1004
const NID_SAT_FAT  = 1258
const NID_SUGAR    = 2000
const NID_FIBER    = 1079

interface FdcNutrient {
  nutrientId: number
  value: number
}

interface FdcFood {
  fdcId: number
  description: string
  dataType: string
  foodNutrients: FdcNutrient[]
}

function getNutrient(nutrients: FdcNutrient[], id: number): number {
  return nutrients.find((n) => n.nutrientId === id)?.value ?? 0
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim()
  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] })
  }

  const apiKey = process.env.USDA_FDC_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'Nutrition search not configured' }, { status: 503 })
  }

  const url = new URL('https://api.nal.usda.gov/fdc/v1/foods/search')
  url.searchParams.set('query', q)
  url.searchParams.set('api_key', apiKey)
  url.searchParams.set('dataType', 'Foundation,SR Legacy')
  url.searchParams.set('pageSize', '10')

  let data: { foods?: FdcFood[] }
  try {
    const res = await fetch(url.toString(), { next: { revalidate: 300 } })
    if (!res.ok) throw new Error(`USDA API ${res.status}`)
    data = await res.json()
  } catch (err) {
    console.error('[nutrition/search] USDA fetch failed', err)
    return NextResponse.json({ error: 'Search unavailable' }, { status: 502 })
  }

  const results = (data.foods ?? []).map((food) => {
    const nutrients = food.foodNutrients ?? []
    const calories  = Math.round(getNutrient(nutrients, NID_CALORIES))
    const proteinG  = Math.round(getNutrient(nutrients, NID_PROTEIN) * 10) / 10
    const fatG      = Math.round(getNutrient(nutrients, NID_FAT) * 10) / 10
    const satFatG   = Math.round(getNutrient(nutrients, NID_SAT_FAT) * 10) / 10
    const sugarG    = Math.round(getNutrient(nutrients, NID_SUGAR) * 10) / 10
    const fiberG    = Math.round(getNutrient(nutrients, NID_FIBER) * 10) / 10
    const points    = calcPoints(calories, satFatG, sugarG, proteinG)

    // Friendly name: capitalize first word, trim overly long USDA descriptions
    const name = food.description
      .replace(/,.*$/, '')  // drop everything after first comma
      .toLowerCase()
      .replace(/^\w/, (c) => c.toUpperCase())
      .slice(0, 60)

    return {
      fdcId:    food.fdcId,
      name,
      fullName: food.description,
      // All values are per 100g
      calories,
      proteinG,
      fatG,
      satFatG,
      sugarG,
      fiberG,
      points,
    }
  })

  return NextResponse.json({ results })
}
