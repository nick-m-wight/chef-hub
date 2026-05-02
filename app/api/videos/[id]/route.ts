import { NextRequest, NextResponse } from 'next/server'
import { requireChef } from '@/lib/auth/utils'
import { createAdminClient } from '@/lib/supabase/server'
import { deleteAsset, deleteLiveStream } from '@/lib/mux/client'

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const user = await requireChef()
    const supabase = createAdminClient()

    const { data: video } = await supabase
      .from('videos')
      .select('id, chef_id, mux_asset_id, is_live')
      .eq('id', id)
      .single()

    if (!video || video.chef_id !== user.chef!.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    // Delete from Mux — best effort, don't fail the request if Mux is unreachable
    if (video.mux_asset_id) {
      try {
        if (video.is_live) {
          await deleteLiveStream(video.mux_asset_id)
        } else {
          // Try as VOD asset first; fall back to live stream ID (older live recordings
          // stored the stream ID in mux_asset_id before the webhook updated it)
          await deleteAsset(video.mux_asset_id).catch(() =>
            deleteLiveStream(video.mux_asset_id!)
          )
        }
      } catch {
        console.warn('[delete-video] Mux deletion failed for', video.mux_asset_id)
      }

      // If this was the chef's active stream, clear their stream credentials
      const { data: chef } = await supabase
        .from('chefs')
        .select('mux_stream_id')
        .eq('id', user.chef!.id)
        .single()

      if (chef?.mux_stream_id === video.mux_asset_id) {
        await supabase
          .from('chefs')
          .update({ mux_stream_id: null, mux_stream_key: null })
          .eq('id', user.chef!.id)
      }
    }

    const { error } = await supabase.from('videos').delete().eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ deleted: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete video'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
