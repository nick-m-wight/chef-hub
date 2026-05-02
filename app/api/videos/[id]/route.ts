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
          // Currently broadcasting — end and delete the live stream object
          await deleteLiveStream(video.mux_asset_id)
          await supabase
            .from('chefs')
            .update({ mux_stream_id: null, mux_stream_key: null })
            .eq('id', user.chef!.id)
        } else {
          // Ended recording — delete only the VOD asset, never the live stream
          // object (which is the chef's permanent stream infrastructure).
          await deleteAsset(video.mux_asset_id).catch((err) =>
            console.warn('[delete-video] Mux asset deletion failed', video.mux_asset_id, err)
          )
        }
      } catch {
        console.warn('[delete-video] Mux deletion failed for', video.mux_asset_id)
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
