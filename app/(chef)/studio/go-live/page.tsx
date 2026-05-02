import { requireChef } from '@/lib/auth/utils'
import { createAdminClient } from '@/lib/supabase/server'
import { GoLive } from '@/components/studio/go-live'

export const metadata = { title: 'Go Live — ChefHub Studio' }

export default async function GoLivePage() {
  const user = await requireChef()
  const chef = user.chef!

  const supabase = createAdminClient()
  const { data: liveVideo } = await supabase
    .from('videos')
    .select('id, mux_playback_id')
    .eq('chef_id', chef.id)
    .eq('is_live', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  return (
    <main className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Go Live</h1>
        <p className="text-mid text-sm mt-1">Set up and launch your live stream</p>
      </div>
      <GoLive
        initialStreamKey={chef.mux_stream_key}
        initialStreamId={chef.mux_stream_id}
        initialPlaybackId={liveVideo?.mux_playback_id ?? null}
        initialVideoId={liveVideo?.id ?? null}
        isAlreadyLive={!!chef.mux_stream_id}
        restreamAddOn={chef.restream_add_on}
        streamingEnabled={process.env.LIVE_STREAMING_ENABLED === 'true'}
      />
    </main>
  )
}
