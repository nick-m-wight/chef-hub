import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getAssetsByLiveStreamId } from '@/lib/mux/client'

// Called by the watch page every 10s when a video is in the processing state.
// Directly queries Mux for the recording asset so the page resolves without
// needing the webhook to fire.
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = createAdminClient()

  const { data: video } = await supabase
    .from('videos')
    .select('id, mux_asset_id, mux_playback_id, is_live')
    .eq('id', id)
    .single()

  // Nothing to do if: not found, still live, already has playback ID, or no stream ID
  if (!video || video.is_live || video.mux_playback_id || !video.mux_asset_id) {
    return NextResponse.json({ synced: false })
  }

  const assets = await getAssetsByLiveStreamId(video.mux_asset_id).catch(() => [])

  // Pick the longest ready asset — the real recording, not a short tail clip
  const ready = assets
    .filter((a) => a.status === 'ready')
    .sort((a, b) => (b.duration ?? 0) - (a.duration ?? 0))[0]

  if (!ready) return NextResponse.json({ synced: false, status: 'processing' })

  const publicPlayback = ready.playback_ids?.find((p) => p.policy === 'public')

  await supabase
    .from('videos')
    .update({
      mux_asset_id: ready.id,
      mux_playback_id: publicPlayback?.id ?? null,
      duration_seconds: ready.duration ? Math.round(ready.duration) : null,
    })
    .eq('id', id)
    .is('mux_playback_id', null)

  return NextResponse.json({ synced: true })
}
