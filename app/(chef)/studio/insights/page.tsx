import { requireChef } from '@/lib/auth/utils'
import { getStudioStats } from '@/lib/data/studio'
import { BarChart2, TrendingUp, Users, DollarSign, Eye, BookOpen, Film, Clock } from 'lucide-react'

export const metadata = { title: 'Insights — ChefHub Studio' }

export default async function InsightsPage() {
  const user = await requireChef()
  const stats = await getStudioStats(user.chef!.id)

  return (
    <main className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Insights</h1>
        <p className="text-mid text-sm mt-1">Analytics for your channel and content</p>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatTile
          icon={<Film className="w-4 h-4 text-signal" />}
          label="Videos"
          value={stats.totalVideos.toLocaleString()}
          color="signal"
        />
        <StatTile
          icon={<Eye className="w-4 h-4 text-sky" />}
          label="Total views"
          value={
            stats.totalViews >= 1000
              ? `${(stats.totalViews / 1000).toFixed(1)}K`
              : stats.totalViews.toLocaleString()
          }
          color="sky"
        />
        <StatTile
          icon={<BookOpen className="w-4 h-4 text-green" />}
          label="Recipes"
          value={stats.recipesPublished.toLocaleString()}
          color="green"
        />
        <StatTile
          icon={<DollarSign className="w-4 h-4 text-gold" />}
          label="Content revenue"
          value={`$${(stats.contentRevenueCents / 100).toFixed(2)}`}
          color="gold"
        />
      </div>

      {/* Channel stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-panel border border-raised rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-signal" />
            <h2 className="text-sm font-medium text-ice">Audience</h2>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-mid">Followers</span>
              <span className="text-ice font-mono text-sm">
                {(user.chef?.follower_count ?? 0).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-mid">Rating</span>
              <span className="text-ice font-mono text-sm">
                {user.chef?.rating ? `${user.chef.rating} / 5.0` : '—'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-mid">Reviews</span>
              <span className="text-ice font-mono text-sm">
                {(user.chef?.total_reviews ?? 0).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-panel border border-raised rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-amber" />
            <h2 className="text-sm font-medium text-ice">Performance</h2>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-mid">Avg views / video</span>
              <span className="text-ice font-mono text-sm">
                {stats.totalVideos > 0
                  ? Math.round(stats.totalViews / stats.totalVideos).toLocaleString()
                  : '—'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-mid">Content revenue</span>
              <span className="text-ice font-mono text-sm">
                ${(stats.contentRevenueCents / 100).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-mid">Rev / video</span>
              <span className="text-ice font-mono text-sm">
                {stats.totalVideos > 0
                  ? `$${(stats.contentRevenueCents / stats.totalVideos / 100).toFixed(2)}`
                  : '—'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts coming soon */}
      <div className="bg-panel border border-raised rounded-xl p-8 text-center">
        <BarChart2 className="w-8 h-8 text-muted mx-auto mb-3" />
        <p className="text-ice font-medium mb-1">Detailed charts coming soon</p>
        <p className="text-mid text-sm max-w-sm mx-auto">
          View graphs, stream performance, tip history, and subscription growth. Available once you have more content and subscribers.
        </p>
      </div>
    </main>
  )
}

function StatTile({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: string
  color: string
}) {
  return (
    <div className="bg-panel border border-raised rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-xs font-mono text-muted uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-2xl font-serif font-bold text-ice">{value}</p>
    </div>
  )
}
