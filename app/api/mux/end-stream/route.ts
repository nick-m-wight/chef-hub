import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireChef } from '@/lib/auth/utils'
import { createAdminClient } from '@/lib/supabase/server'
import { endLiveStream } from '@/lib/mux/client'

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

    await endLiveStream(stream_id)

    const supabase = createAdminClient()

    // Mark video as no longer live
    await supabase
      .from('videos')
      .update({ is_live: false, published_at: new Date().toISOString() })
      .eq('chef_id', user.chef!.id)
      .eq('mux_asset_id', stream_id)

    // Clear stream from chef record
    await supabase
      .from('chefs')
      .update({ mux_stream_id: null })
      .eq('id', user.chef!.id)

    return NextResponse.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to end stream'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
