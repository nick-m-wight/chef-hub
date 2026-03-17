import { requireChef } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Users, Plus, Video, PlayCircle, MapPin } from 'lucide-react'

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
}

const TYPE_ICON: Record<string, typeof Video> = {
  live: Video,
  recorded: PlayCircle,
  in_person: MapPin,
}

export default async function ClassesPage() {
  const user = await requireChef()
  const supabase = await createClient()

  const { data: items } = await supabase
    .from('classes')
    .select('id, title, type, skill_level, scheduled_at, duration_mins, max_students, published_at')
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
        <div className="space-y-3">
          {classes.map((c) => {
            const Icon = TYPE_ICON[c.type] ?? Users
            const isScheduled = c.scheduled_at && new Date(c.scheduled_at) > new Date()
            const status = !c.published_at ? 'draft' : isScheduled ? 'scheduled' : 'published'

            return (
              <div
                key={c.id}
                className="flex items-center gap-4 bg-panel border border-raised rounded-xl p-4 hover:border-slate transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-amber/10 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-amber" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-ice font-medium truncate">{c.title}</p>
                  <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                    <span className="text-muted text-xs font-mono capitalize">{c.skill_level}</span>
                    {c.duration_mins && (
                      <span className="text-muted text-xs font-mono">{c.duration_mins} min</span>
                    )}
                    {c.max_students && (
                      <span className="text-muted text-xs font-mono">Max {c.max_students}</span>
                    )}
                    {c.scheduled_at && (
                      <span className="text-mid text-xs font-mono">
                        {new Date(c.scheduled_at).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric',
                        })}
                      </span>
                    )}
                  </div>
                </div>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded border shrink-0 ${
                  status === 'published' ? 'bg-green/15 text-green border-green/30'
                  : status === 'scheduled' ? 'bg-amber/15 text-amber border-amber/30'
                  : 'bg-muted/20 text-mid border-muted/30'
                }`}>
                  {status}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}
