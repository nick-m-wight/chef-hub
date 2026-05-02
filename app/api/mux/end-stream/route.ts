import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireChef } from '@/lib/auth/utils'
import { createAdminClient } from '@/lib/supabase/server'
import { endLiveStream, getLiveStream } from '@/lib/mux/client'

const Schema = z.object({
  stream_id: z.string().min(1),
})

export async function POST(req: NextRequest) {
  try {
    const user = await requireChef()
    const body = await req.json()
    const { stream_id } = Schema.parse(body)

    // Verify this stream belongs to this chef
    if (user.chef!.mux_stream_id !== stream_id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Only call PUT /complete if the stream is still active. If OBS already
    // stopped, calling /complete creates a second tiny tail asset.
    const muxStream = await getLiveStream(stream_id).catch(() => null)
    if (muxStream?.status === 'active') {
      await endLiveStream(stream_id)
    }

    const supabase = createAdminClient()

    // Mark video as no longer live and clear the live-stream playback ID.
    // The recording is now being processed by Mux; the video.asset.ready webhook
    // will set the real VOD playback ID once the asset is ready (~2–5 min).
    // Clearing it here prevents the watch page from trying to play the live-stream
    // playback ID as on-demand, which would error.
    await supabase
      .from('videos')
      .update({ is_live: false, published_at: new Date().toISOString(), mux_playback_id: null })
      .eq('chef_id', user.chef!.id)
      .eq('mux_asset_id', stream_id)

    // Leave mux_stream_id/mux_stream_key on the chef record — the Mux live
    // stream object still exists and can accept new RTMP connections next session.
    // Clearing it here would force a new stream (and new OBS key) on every Go Live.

    return NextResponse.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to end stream'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
