import { NextResponse } from 'next/server'
import { requireChef } from '@/lib/auth/utils'
import { createAdminClient } from '@/lib/supabase/server'
import { regenerateStreamKey, createLiveStream } from '@/lib/mux/client'

export async function POST() {
  try {
    const user = await requireChef()
    const chef = user.chef!
    const supabase = createAdminClient()

    let streamKey: string
    let streamId: string

    if (chef.mux_stream_id) {
      // Reset key on the existing stream — no orphaned streams
      const result = await regenerateStreamKey(chef.mux_stream_id)
      streamKey = result.stream_key
      streamId = chef.mux_stream_id
    } else {
      // No stream yet — create one
      const stream = await createLiveStream()
      streamKey = stream.stream_key
      streamId = stream.id
    }

    await supabase
      .from('chefs')
      .update({ mux_stream_key: streamKey, mux_stream_id: streamId })
      .eq('id', chef.id)

    return NextResponse.json({ stream_key: streamKey, stream_id: streamId })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to regenerate key'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
