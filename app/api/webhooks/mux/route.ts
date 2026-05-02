import { NextRequest, NextResponse } from 'next/server'
import { createHmac, timingSafeEqual } from 'crypto'
import { createAdminClient } from '@/lib/supabase/server'
import { notifyFollowers } from '@/lib/notifications/fan-out'

// Mux webhook signature verification
// Docs: https://docs.mux.com/guides/receive-webhooks#check-the-webhook-signature
function verifyMuxSignature(body: string, muxSignatureHeader: string): boolean {
  const secret = process.env.MUX_WEBHOOK_SIGNING_SECRET
  if (!secret) {
    console.error('[mux-webhook] MUX_WEBHOOK_SIGNING_SECRET not set')
    return false
  }

  // Header format: "t=<timestamp>,v1=<signature>"
  const parts = Object.fromEntries(
    muxSignatureHeader.split(',').map((part) => part.split('=') as [string, string])
  )
  const timestamp = parts['t']
  const signature = parts['v1']
  if (!timestamp || !signature) return false

  // Reject if timestamp is older than 5 minutes
  const age = Date.now() / 1000 - parseInt(timestamp, 10)
  if (age > 300) return false

  const payload = `${timestamp}.${body}`
  const expected = createHmac('sha256', secret).update(payload).digest('hex')

  try {
    return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(signature, 'hex'))
  } catch {
    return false
  }
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const muxSig = req.headers.get('mux-signature')

  if (!muxSig) {
    return NextResponse.json({ error: 'Missing mux-signature' }, { status: 400 })
  }

  if (!verifyMuxSignature(body, muxSig)) {
    console.error('[mux-webhook] Invalid signature')
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  let event: { type: string; data: Record<string, unknown> }
  try {
    event = JSON.parse(body)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const supabase = createAdminClient()

  try {
    switch (event.type) {
      // VOD asset finished processing — set playback IDs on the videos row
      case 'video.asset.ready': {
        const asset = event.data as {
          id: string
          passthrough?: string
          live_stream_id?: string
          playback_ids?: Array<{ id: string; policy: string }>
          duration?: number
        }

        // VOD uploads set passthrough to the video UUID at upload time.
        // Live recordings don't have a reliable passthrough (Mux won't let us
        // patch it onto an existing stream), so fall back to looking up the
        // video row by the live_stream_id Mux embeds in recording assets.
        let videoId = asset.passthrough
        if (!videoId && asset.live_stream_id) {
          const { data: liveVideo } = await supabase
            .from('videos')
            .select('id')
            .eq('mux_asset_id', asset.live_stream_id)
            .maybeSingle()
          videoId = liveVideo?.id ?? undefined
        }

        if (!videoId) {
          console.warn('[mux-webhook] video.asset.ready: cannot identify video', { assetId: asset.id })
          break
        }

        const publicPlayback = asset.playback_ids?.find((p) => p.policy === 'public')

        // Only update if mux_playback_id is still null — first asset wins.
        // If the chef hit End Stream while OBS was already idle, Mux creates a
        // short tail asset; we don't want it overwriting the real recording.
        const { data: updatedVideo } = await supabase
          .from('videos')
          .update({
            mux_asset_id: asset.id,
            mux_playback_id: publicPlayback?.id ?? null,
            duration_seconds: asset.duration ? Math.round(asset.duration) : null,
            published_at: new Date().toISOString(),
          })
          .eq('id', videoId)
          .is('mux_playback_id', null)
          .select('chef_id, title, chef:chefs(profile:profiles!chefs_id_fkey(display_name, username))')
          .single()

        if (updatedVideo) {
          const chefName = (updatedVideo.chef as unknown as { profile: { display_name: string | null; username: string } } | null)?.profile?.display_name
            ?? (updatedVideo.chef as unknown as { profile: { display_name: string | null; username: string } } | null)?.profile?.username
            ?? 'A chef'
          notifyFollowers({
            chefId: updatedVideo.chef_id,
            type: 'new_video',
            title: `${chefName} posted a new video`,
            body: updatedVideo.title,
            link: `/watch/${videoId}`,
          }).catch((err) => console.error('[mux-webhook] notify failed', err))
        }

        console.log('[mux-webhook] video.asset.ready', { videoId, assetId: asset.id })
        break
      }

      // Live stream started broadcasting
      case 'video.live_stream.active': {
        const stream = event.data as { id: string; stream_key: string }

        // Look up the chef by their mux_stream_id
        await supabase
          .from('videos')
          .update({ is_live: true })
          .eq('mux_asset_id', stream.id)

        // Also mark the chef's live stream as active via stream key lookup
        const { data: chef } = await supabase
          .from('chefs')
          .select('id')
          .eq('mux_stream_id', stream.id)
          .single()

        if (chef) {
          // Update the chef's active live video to is_live = true
          await supabase
            .from('videos')
            .update({ is_live: true })
            .eq('chef_id', chef.id)
            .eq('is_live', false)
            .is('published_at', null)
            .order('created_at', { ascending: false })
            // Only the most recent unpublished video for this chef

          // Look up chef name and live video for notification
          const { data: liveVideo } = await supabase
            .from('videos')
            .select('id, title, chef:chefs(profile:profiles!chefs_id_fkey(display_name, username))')
            .eq('chef_id', chef.id)
            .eq('is_live', true)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle()

          if (liveVideo) {
            const chefName = (liveVideo.chef as unknown as { profile: { display_name: string | null; username: string } } | null)?.profile?.display_name
              ?? (liveVideo.chef as unknown as { profile: { display_name: string | null; username: string } } | null)?.profile?.username
              ?? 'A chef'
            notifyFollowers({
              chefId: chef.id,
              type: 'chef_live',
              title: `${chefName} is live now`,
              body: liveVideo.title,
              link: `/watch/${liveVideo.id}`,
            }).catch((err) => console.error('[mux-webhook] notify failed', err))
          }
        }

        console.log('[mux-webhook] video.live_stream.active', { streamId: stream.id })
        break
      }

      // Live stream went idle (no active broadcaster)
      case 'video.live_stream.idle': {
        const stream = event.data as { id: string }

        const { data: chef } = await supabase
          .from('chefs')
          .select('id')
          .eq('mux_stream_id', stream.id)
          .single()

        if (chef) {
          await supabase
            .from('videos')
            .update({ is_live: false })
            .eq('chef_id', chef.id)
            .eq('is_live', true)
        }

        console.log('[mux-webhook] video.live_stream.idle', { streamId: stream.id })
        break
      }

      // Asset errored during processing
      case 'video.asset.errored': {
        const asset = event.data as { id: string; passthrough?: string; errors?: unknown }
        console.error('[mux-webhook] video.asset.errored', {
          assetId: asset.id,
          videoId: asset.passthrough,
          errors: asset.errors,
        })
        break
      }

      default:
        console.log('[mux-webhook] Unhandled event:', event.type)
    }

    return NextResponse.json({ received: true })
  } catch (err) {
    console.error('[mux-webhook] Handler error', err)
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}
