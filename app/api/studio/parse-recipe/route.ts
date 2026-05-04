import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import Anthropic from '@anthropic-ai/sdk'
import { requireChef } from '@/lib/auth/utils'

const Schema = z.object({
  text: z.string().min(10).max(10000),
})

const ResponseSchema = z.object({
  is_recipe: z.boolean(),
  title: z.string().nullable().optional().transform((v) => v ?? ''),
  cuisine: z.string().nullable().optional(),
  prep_time_mins: z.union([z.number(), z.string()]).nullable().optional().transform((v) =>
    v == null ? null : Number(v) || null
  ),
  cook_time_mins: z.union([z.number(), z.string()]).nullable().optional().transform((v) =>
    v == null ? null : Number(v) || null
  ),
  servings: z.union([z.number(), z.string()]).nullable().optional().transform((v) =>
    v == null ? null : Number(v) || null
  ),
  ingredients: z.array(
    z.object({
      qty: z.union([z.string(), z.number(), z.null()]).transform((v) => v == null ? '' : String(v)),
      unit: z.string().nullable().optional().transform((v) => v ?? ''),
      name: z.string(),
    })
  ).nullable().optional().transform((v) => v ?? []),
  steps: z.array(z.string()).nullable().optional().transform((v) => v ?? []),
})

const client = new Anthropic()

export async function POST(req: NextRequest) {
  try {
    await requireChef()
    const body = await req.json()
    const { text } = Schema.parse(body)

    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: `Analyze the following text and return ONLY a JSON object with these exact fields:
- is_recipe: boolean (true only if the text is actually a food recipe)
- title: string
- cuisine: string or null (e.g. "Italian", "Mexican")
- prep_time_mins: number or null
- cook_time_mins: number or null
- servings: number or null
- ingredients: array of { qty: string, unit: string, name: string }
- steps: array of strings (each step as a complete sentence)

If is_recipe is false, set all other fields to null or empty arrays.

Text:
${text}

Return only the JSON object, no markdown fences, no explanation.`,
        },
      ],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text.trim() : ''

    // Strip markdown code fences if the model wrapped the JSON anyway
    const stripped = raw.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim()

    const jsonStart = stripped.indexOf('{')
    const jsonEnd = stripped.lastIndexOf('}')
    if (jsonStart === -1 || jsonEnd === -1) {
      console.error('[parse-recipe] no JSON object in response:', raw)
      return NextResponse.json({ error: 'Model did not return valid JSON' }, { status: 422 })
    }

    let parsed: unknown
    try {
      parsed = JSON.parse(stripped.slice(jsonStart, jsonEnd + 1))
    } catch (e) {
      console.error('[parse-recipe] JSON.parse failed:', e, 'raw:', raw)
      return NextResponse.json({ error: 'Could not parse model response as JSON' }, { status: 422 })
    }

    const validated = ResponseSchema.safeParse(parsed)
    if (!validated.success) {
      console.error('[parse-recipe] Zod validation failed:', validated.error.flatten(), 'parsed:', parsed)
      return NextResponse.json({ error: 'Model response did not match expected schema' }, { status: 422 })
    }

    if (!validated.data.is_recipe) {
      return NextResponse.json({ error: 'That doesn\'t look like a recipe. Paste the full recipe text including ingredients and steps.' }, { status: 422 })
    }

    return NextResponse.json(validated.data)
  } catch (err) {
    console.error('[parse-recipe] unexpected error:', err)
    const message = err instanceof Error ? err.message : 'Parse failed'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
