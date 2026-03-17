import { requireChef } from '@/lib/auth/utils'
import { getScheduledContent } from '@/lib/data/studio'
import { Calendar, Clock, Users } from 'lucide-react'

export const metadata = { title: 'Schedule — ChefHub Studio' }

type ScheduledVideo = { id: string; title: string; thumbnail_url: string | null; published_at: string | null; duration_seconds: number | null }
type ScheduledClass = { id: string; title: string; type: string; skill_level: string | null; scheduled_at: string | null; duration_mins: number | null; max_students: number | null }

export default async function SchedulePage() {
  const user = await requireChef()
  const raw = await getScheduledContent(user.chef!.id)
  const scheduledVideos = raw.scheduledVideos as ScheduledVideo[]
  const scheduledClasses = raw.scheduledClasses as ScheduledClass[]

  const hasContent = scheduledVideos.length > 0 || scheduledClasses.length > 0

  return (
    <main className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Schedule</h1>
        <p className="text-mid text-sm mt-1">Upcoming streams and classes</p>
      </div>

      {!hasContent ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-12 h-12 rounded-full bg-raised flex items-center justify-center mb-4">
            <Calendar className="w-5 h-5 text-muted" />
          </div>
          <p className="text-ice font-medium mb-1">Nothing scheduled</p>
          <p className="text-mid text-sm max-w-xs mb-6">
            Schedule a class or set a publish date on a video to see it here.
          </p>
          <a
            href="/studio/upload"
            className="px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
          >
            Create content
          </a>
        </div>
      ) : (
        <div className="space-y-8">
          {scheduledVideos.length > 0 && (
            <section>
              <h2 className="text-xs font-mono text-muted uppercase tracking-wider mb-4">
                Scheduled Videos
              </h2>
              <div className="space-y-3">
                {scheduledVideos.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center gap-4 bg-panel border border-raised rounded-xl p-4"
                  >
                    <div className="w-10 h-10 rounded-lg bg-signal/10 flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5 text-signal" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-ice font-medium truncate">{v.title}</p>
                      {v.published_at && (
                        <p className="text-mid text-xs font-mono mt-0.5">
                          {new Date(v.published_at).toLocaleString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-mono text-amber bg-amber/10 px-2 py-0.5 rounded border border-amber/20">
                      Scheduled
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {scheduledClasses.length > 0 && (
            <section>
              <h2 className="text-xs font-mono text-muted uppercase tracking-wider mb-4">
                Upcoming Classes
              </h2>
              <div className="space-y-3">
                {scheduledClasses.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center gap-4 bg-panel border border-raised rounded-xl p-4"
                  >
                    <div className="w-10 h-10 rounded-lg bg-amber/10 flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5 text-amber" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-ice font-medium truncate">{c.title}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        {c.scheduled_at && (
                          <span className="text-mid text-xs font-mono">
                            {new Date(c.scheduled_at).toLocaleString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                        {c.duration_mins && (
                          <span className="text-muted text-xs font-mono">{c.duration_mins} min</span>
                        )}
                        {c.max_students && (
                          <span className="text-muted text-xs font-mono">
                            Up to {c.max_students} students
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-xs font-mono capitalize text-sky bg-sky/10 px-2 py-0.5 rounded border border-sky/20">
                      {c.type.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  )
}
