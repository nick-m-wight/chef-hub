import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/utils'
import { isRateLimited } from '@/lib/utils/rate-limit'

const BodySchema = z.object({
  session_id: z.string().max(128).optional(),
})

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: listing_id } = await params

  if (!listing_id) {
    return NextResponse.json({ error: 'Missing listing id' }, { status: 400 })
  }

  // Rate limit by IP — 60 clicks/min to prevent click fraud
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (isRateLimited(`shop-click:${ip}`, 60, 60_000)) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
  }

  let session_id: string | undefined
  try {
    const body = await req.json()
    const parsed = BodySchema.safeParse(body)
    if (parsed.success) session_id = parsed.data.session_id
  } catch {
    // body is optional
  }

  const supabase = await createClient()
  const user = await getCurrentUser()

  await supabase.from('partner_clicks').insert({
    listing_id,
    viewer_id: user?.id ?? null,
    session_id: session_id ?? null,
  })

  return NextResponse.json({ ok: true })
}
