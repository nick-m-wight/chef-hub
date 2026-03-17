import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireChef } from '@/lib/auth/utils'

const Schema = z.object({
  text: z.string().min(10).max(10000),
})

// TODO: Replace stub with real Claude API call
// Install: npm install @anthropic-ai/sdk
// import Anthropic from '@anthropic-ai/sdk'
// const anthropic = new Anthropic()

export async function POST(req: NextRequest) {
  try {
    await requireChef()
    const body = await req.json()
    const { text } = Schema.parse(body)

    // Stub: return a placeholder parsed structure
    // In production, this calls Claude to extract structured recipe data from free-form text
    const mockResponse = {
      title: 'Parsed Recipe',
      cuisine: null,
      prep_time_mins: null,
      cook_time_mins: null,
      servings: null,
      ingredients: [{ qty: '1', unit: 'cup', name: 'Example ingredient from your text' }],
      steps: [text.split('\n').filter(Boolean)[0] ?? 'See original text'],
    }

    return NextResponse.json(mockResponse)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Parse failed'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
