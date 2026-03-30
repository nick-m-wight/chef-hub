import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireChef } from '@/lib/auth/utils'
import { createAdminClient } from '@/lib/supabase/server'
import { createLiveStream } from '@/lib/mux/client'

const Schema = z.object({
  title: z.string().min(1).max(200),
  access: z.enum(['public', 'subscribers', 'ticket_holders']).default('public'),
})

export async function POST(req: NextRequest) {
  try {
    const user = await requireChef()
    const body = await req.json()
    const { title, access } = Schema.parse(body)

    const stream = await createLiveStream()
    const supabase = createAdminClient()

    // Save stream to videos table (is_live = true, no asset yet)
    const { data: video, error: videoError } = await supabase
      .from('videos')
      .insert({
        chef_id: user.chef!.id,
        title,
        is_live: true,
        tier: access === 'public' ? 'free' : access === 'subscribers' ? 'signature' : 'reserved',
        mux_asset_id: stream.id,
        mux_playback_id: stream.playback_ids[0]?.id ?? null,
      })
      .select('id')
      .single()

    if (videoError) throw new Error(videoError.message)

    // Update chef record with active stream
    const { error: chefError } = await supabase
      .from('chefs')
      .update({
        mux_stream_id: stream.id,
        mux_stream_key: stream.stream_key,
      })
      .eq('id', user.chef!.id)

    if (chefError) throw new Error(chefError.message)

    return NextResponse.json({
      stream_id: stream.id,
      stream_key: stream.stream_key,
      playback_id: stream.playback_ids[0]?.id,
      video_id: video.id,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create stream'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
