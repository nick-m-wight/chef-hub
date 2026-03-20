export const dynamic = 'force-dynamic'

import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import { Lock, Play, BookOpen } from 'lucide-react'

export const metadata = { title: 'Library — ChefHub' }

type UnlockedVideo = {
  video_id: string
  amount_cents: number
  created_at: string
  video: {
    title: string
    thumbnail_url: string | null
    duration_seconds: number | null
    cuisine: string | null
    tier: string | null
    chef: {
      slug: string
      profile: { display_name: string | null; username: string } | null
    } | null
  } | null
}

function formatDuration(secs: number): string {
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export default async function LibraryPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in')

  const supabase = await createClient()

  const { data: unlocks } = await supabase
    .from('content_unlocks')
    .select(`
      video_id, amount_cents, created_at,
      video:videos(
        title, thumbnail_url, duration_seconds, cuisine, tier,
        chef:chefs(slug, profile:profiles!chefs_id_fkey(display_name, username))
      )
    `)
    .eq('viewer_id', user.id)
    .order('created_at', { ascending: false })

  const items = (unlocks ?? []) as unknown as UnlockedVideo[]

  return (
    <div className="min-h-screen pt-6 pb-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-serif font-bold text-ice mb-1">Library</h1>
          <p className="text-mid text-sm">Videos you've unlocked</p>
        </div>


        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-14 h-14 rounded-full bg-raised flex items-center justify-center mb-5">
              <Lock className="w-6 h-6 text-muted" />
            </div>
            <p className="text-ice font-medium mb-2">Nothing here yet</p>
            <p className="text-mid text-sm max-w-xs mb-6">
              Unlock craft tier content from your favourite chefs and it'll live here forever.
            </p>
            <Link
              href="/watch"
              className="px-5 py-2.5 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
            >
              Browse content
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((item) => {
              const v = item.video
              if (!v) return null
              const chefName = v.chef?.profile?.display_name ?? v.chef?.profile?.username ?? 'Chef'
              const chefSlug = v.chef?.slug

              return (
                <Link
                  key={item.video_id}
                  href={`/watch/${item.video_id}`}
                  className="group bg-panel border border-raised rounded-2xl overflow-hidden hover:border-slate transition-colors"
                >
                  {/* Thumbnail */}
                  <div className="aspect-video bg-raised relative overflow-hidden">
                    {v.thumbnail_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={v.thumbnail_url}
                        alt={v.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Play className="w-10 h-10 text-muted" />
                      </div>
                    )}
                    {v.duration_seconds && (
                      <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/70 text-white text-[10px] font-mono">
                        {formatDuration(v.duration_seconds)}
                      </span>
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-signal/20 border border-signal/40 text-signal text-[10px] font-mono">
                      Unlocked
                    </span>
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <p className="text-sm font-medium text-ice line-clamp-2 mb-1">{v.title}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-mid">{chefName}</span>
                      {v.cuisine && (
                        <span className="text-[10px] font-mono text-muted">{v.cuisine}</span>
                      )}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}

        {/* Recipes shortcut */}
        {items.length > 0 && (
          <div className="mt-12 p-5 bg-panel border border-raised rounded-2xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-signal shrink-0" />
              <div>
                <p className="text-sm font-medium text-ice">Looking for recipes?</p>
                <p className="text-xs text-muted mt-0.5">Browse the full recipe library from all chefs you follow.</p>
              </div>
            </div>
            <Link
              href="/watch?tab=chefs"
              className="px-4 py-2 bg-raised border border-raised text-mid rounded-lg text-xs font-sans hover:text-ice hover:border-slate transition-colors shrink-0"
            >
              Browse chefs
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
