import Link from 'next/link'
import { requireChef } from '@/lib/auth/utils'
import { getStudioStats } from '@/lib/data/studio'
import { BarChart2, Film, Eye, BookOpen, Users, DollarSign, ShoppingBag, Package, GraduationCap, Star } from 'lucide-react'

export const metadata = { title: 'Insights — ChefHub Studio' }

export default async function InsightsPage() {
  const user = await requireChef()
  const stats = await getStudioStats(user.chef!.id)

  const avgViews = stats.totalVideos > 0 ? Math.round(stats.totalViews / stats.totalVideos) : 0
  const revPerVideo = stats.totalVideos > 0 ? stats.contentRevenueCents / stats.totalVideos / 100 : 0

  return (
    <main className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Insights</h1>
        <p className="text-mid text-sm mt-1">Analytics for your channel and content</p>
      </div>

      {/* ── Audience ── */}
      <section className="mb-8">
        <h2 className="text-xs font-mono text-muted uppercase tracking-wider mb-4">Audience</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatTile icon={<Users className="w-4 h-4 text-signal" />} label="Followers" value={(stats.followerCount).toLocaleString()} />
          <StatTile icon={<Eye className="w-4 h-4 text-sky" />} label="Total views" value={stats.totalViews >= 1000 ? `${(stats.totalViews / 1000).toFixed(1)}K` : stats.totalViews.toLocaleString()} />
          <StatTile icon={<Star className="w-4 h-4 text-gold" />} label="Rating" value={user.chef?.rating ? `${user.chef.rating.toFixed(1)} / 5` : '—'} />
          <StatTile icon={<Users className="w-4 h-4 text-mid" />} label="Reviews" value={(user.chef?.total_reviews ?? 0).toLocaleString()} />
        </div>
      </section>

      {/* ── Content ── */}
      <section className="mb-8">
        <h2 className="text-xs font-mono text-muted uppercase tracking-wider mb-4">Content</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatTile icon={<Film className="w-4 h-4 text-signal" />} label="Videos" value={stats.totalVideos.toLocaleString()} href="/studio" />
          <StatTile icon={<BookOpen className="w-4 h-4 text-green" />} label="Recipes published" value={stats.recipesPublished.toLocaleString()} href="/studio/recipes" />
          <StatTile icon={<GraduationCap className="w-4 h-4 text-amber" />} label="Classes" value={stats.totalClasses.toLocaleString()} href="/studio/classes" />
          <StatTile icon={<Package className="w-4 h-4 text-sky" />} label="Merch products" value={stats.totalMerch.toLocaleString()} href="/studio/merch" />
        </div>
      </section>

      {/* ── Revenue ── */}
      <section className="mb-8">
        <h2 className="text-xs font-mono text-muted uppercase tracking-wider mb-4">Revenue</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatTile icon={<DollarSign className="w-4 h-4 text-gold" />} label="Content revenue" value={`$${(stats.contentRevenueCents / 100).toFixed(2)}`} />
          <StatTile icon={<ShoppingBag className="w-4 h-4 text-green" />} label="Kit orders" value={stats.totalKitOrders.toLocaleString()} />
          <StatTile icon={<DollarSign className="w-4 h-4 text-green" />} label="Kit royalties" value={`$${(stats.kitRoyaltiesCents / 100).toFixed(2)}`} />
          <StatTile icon={<Film className="w-4 h-4 text-mid" />} label="Rev / video" value={stats.totalVideos > 0 ? `$${revPerVideo.toFixed(2)}` : '—'} />
        </div>
      </section>

      {/* ── Performance ── */}
      <section className="mb-8">
        <h2 className="text-xs font-mono text-muted uppercase tracking-wider mb-4">Performance</h2>
        <div className="bg-panel border border-raised rounded-xl p-6">
          <div className="space-y-3">
            <Row label="Avg views / video" value={avgViews > 0 ? avgViews.toLocaleString() : '—'} />
            <Row label="Total views" value={stats.totalViews.toLocaleString()} />
            <Row label="Content revenue" value={`$${(stats.contentRevenueCents / 100).toFixed(2)}`} />
            <Row label="Kit royalties earned" value={`$${(stats.kitRoyaltiesCents / 100).toFixed(2)}`} />
          </div>
        </div>
      </section>

      {/* Charts placeholder */}
      <div className="bg-panel border border-raised rounded-xl p-8 text-center">
        <BarChart2 className="w-8 h-8 text-muted mx-auto mb-3" />
        <p className="text-ice font-medium mb-1">Detailed charts coming soon</p>
        <p className="text-mid text-sm max-w-sm mx-auto">
          Stream performance, tip history, and subscription growth — available once you have more data.
        </p>
      </div>
    </main>
  )
}

function StatTile({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: string; href?: string }) {
  const inner = (
    <div className={cn('bg-panel border border-raised rounded-xl p-4', href && 'hover:border-signal/50 transition-colors cursor-pointer')}>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-xs font-mono text-muted uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-2xl font-serif font-bold text-ice">{value}</p>
    </div>
  )
  if (href) return <Link href={href}>{inner}</Link>
  return inner
}

function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(' ')
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-mid">{label}</span>
      <span className="text-ice font-mono text-sm">{value}</span>
    </div>
  )
}
