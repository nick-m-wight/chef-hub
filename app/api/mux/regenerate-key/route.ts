import { NextResponse } from 'next/server'
import { requireChef } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import { createLiveStream } from '@/lib/mux/client'

export async function POST() {
  try {
    const user = await requireChef()

    // Create a fresh Mux live stream (new stream = new key)
    const stream = await createLiveStream()
    const supabase = await createClient()

    await supabase
      .from('chefs')
      .update({ mux_stream_key: stream.stream_key, mux_stream_id: stream.id })
      .eq('id', user.chef!.id)

    return NextResponse.json({ stream_key: stream.stream_key, stream_id: stream.id })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to regenerate key'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
