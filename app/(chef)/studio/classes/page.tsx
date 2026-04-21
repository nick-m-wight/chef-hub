import { requireChef } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Users, Plus, Video, PlayCircle, MapPin, Clock, ExternalLink } from 'lucide-react'

export const metadata = { title: 'Classes — ChefHub Studio' }

type ClassRow = {
  id: string
  title: string
  type: 'live' | 'recorded' | 'in_person'
  skill_level: string
  scheduled_at: string | null
  duration_mins: number | null
  max_students: number | null
  published_at: string | null
  cover_url: string | null
}

const TYPE_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  live: Video,
  recorded: PlayCircle,
  in_person: MapPin,
}

const TYPE_LABEL: Record<string, string> = {
  live: 'Live',
  recorded: 'Recorded',
  in_person: 'In-person',
}

export default async function ClassesPage() {
  const user = await requireChef()
  const supabase = await createClient()

  const { data: items } = await supabase
    .from('classes')
    .select('id, title, type, skill_level, scheduled_at, duration_mins, max_students, published_at, cover_url')
    .eq('chef_id', user.chef!.id)
    .order('created_at', { ascending: false })

  const classes = (items ?? []) as ClassRow[]

  return (
    <main className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-ice">Classes</h1>
          <p className="text-mid text-sm mt-1">Live, recorded, and in-person classes</p>
        </div>
        <Link
          href="/studio/upload"
          className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create class
        </Link>
      </div>

      {classes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-12 h-12 rounded-full bg-raised flex items-center justify-center mb-4">
            <Users className="w-5 h-5 text-muted" />
          </div>
          <p className="text-ice font-medium mb-1">No classes yet</p>
          <p className="text-mid text-sm max-w-xs mb-6">
            Teach live, sell pre-recorded classes, or host in-person cooking experiences.
          </p>
          <Link
            href="/studio/upload"
            className="px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
          >
            Create your first class
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((c) => {
            const Icon = TYPE_ICON[c.type] ?? Users
            const isScheduled = c.scheduled_at && new Date(c.scheduled_at) > new Date()
            const status = !c.published_at ? 'draft' : isScheduled ? 'scheduled' : 'published'

            return (
              <div key={c.id} className="relative group bg-panel border border-raised rounded-xl overflow-hidden hover:border-slate transition-colors flex flex-col">
                {/* Thumbnail */}
                <div className="aspect-video bg-amber/10 relative flex items-center justify-center">
                  {c.cover_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.cover_url} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <Icon className="w-10 h-10 text-amber/40" />
                  )}
                  <span className={`absolute top-2 left-2 text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                    status === 'published' ? 'bg-green/15 text-green border-green/30'
                    : status === 'scheduled' ? 'bg-amber/15 text-amber border-amber/30'
                    : 'bg-muted/20 text-mid border-muted/30'
                  }`}>
                    {status}
                  </span>
                  <span className="absolute top-2 right-2 text-[10px] font-mono px-1.5 py-0.5 rounded border bg-amber/10 text-amber border-amber/25">
                    {TYPE_LABEL[c.type]}
                  </span>
                </div>

                <Link href={`/studio/classes/${c.id}/edit`} className="p-3 flex-1 flex flex-col">
                  <p className="text-sm text-ice font-medium line-clamp-2 leading-snug mb-2 group-hover:text-signal transition-colors">
                    {c.title}
                  </p>
                  <div className="flex items-center gap-2 text-xs font-mono text-muted flex-wrap">
                    <span className="capitalize">{c.skill_level}</span>
                    {c.duration_mins && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />{c.duration_mins}m
                      </span>
                    )}
                    {c.max_students && (
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />Max {c.max_students}
                      </span>
                    )}
                    {c.scheduled_at && (
                      <span>
                        {new Date(c.scheduled_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>
                </Link>

                {c.published_at && (
                  <a
                    href={`/classes/${c.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-3 right-3 p-1 text-muted hover:text-ice transition-colors"
                    title="View as viewer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}
