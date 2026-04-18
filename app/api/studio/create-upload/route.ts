import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireChef } from '@/lib/auth/utils'
import { createAdminClient } from '@/lib/supabase/server'
import { createDirectUpload } from '@/lib/mux/client'

const Schema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  cuisine: z.string().optional(),
  tier: z.enum(['free', 'signature', 'tasting', 'feature', 'reserved']),
  price_cents: z.number().int().min(0).nullable().optional(),
})

export async function POST(req: NextRequest) {
  const user = await requireChef()
  const body = await req.json()
  const parsed = Schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { title, description, cuisine, tier, price_cents } = parsed.data
  const admin = createAdminClient()

  // Create the video row first — its UUID becomes the Mux passthrough
  const { data: video, error: insertError } = await admin
    .from('videos')
    .insert({
      chef_id: user.chef!.id,
      title,
      description: description ?? null,
      cuisine: cuisine ?? null,
      tier,
      price_cents: price_cents ?? null,
    })
    .select('id')
    .single()

  if (insertError || !video) {
    console.error('[create-upload] insert failed', insertError)
    return NextResponse.json({ error: 'Failed to create video record' }, { status: 500 })
  }

  const corsOrigin = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  let uploadUrl: string
  try {
    const result = await createDirectUpload(video.id, corsOrigin)
    uploadUrl = result.uploadUrl
  } catch (err) {
    console.error('[create-upload] Mux error', err)
    await createAdminClient().from('videos').delete().eq('id', video.id)
    return NextResponse.json({ error: 'Failed to create Mux upload — check MUX credentials' }, { status: 500 })
  }

  return NextResponse.json({ uploadUrl, videoId: video.id })
}
