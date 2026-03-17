'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Film,
  BookOpen,
  Users,
  Package,
  Eye,
  DollarSign,
  TrendingUp,
  FileText,
  Plus,
  Clock,
  Utensils,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ContentItem, ContentItemType, ContentStatus, StudioStats } from '@/lib/data/studio'

interface ContentLibraryProps {
  stats: StudioStats
  items: ContentItem[]
}

type TabFilter = 'all' | ContentItemType

const TABS: { id: TabFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'video', label: 'Videos' },
  { id: 'recipe', label: 'Recipes' },
  { id: 'class', label: 'Classes' },
  { id: 'merch', label: 'Merch' },
]

const TYPE_BG: Record<ContentItemType, string> = {
  video: 'bg-signal/10',
  recipe: 'bg-green/10',
  class: 'bg-amber/10',
  merch: 'bg-sky/10',
}

const TYPE_ICON_COLOR: Record<ContentItemType, string> = {
  video: 'text-signal',
  recipe: 'text-green',
  class: 'text-amber',
  merch: 'text-sky',
}

const TYPE_ICON: Record<ContentItemType, React.ComponentType<{ className?: string }>> = {
  video: Film,
  recipe: Utensils,
  class: Users,
  merch: Package,
}

const STATUS_STYLE: Record<ContentStatus, string> = {
  live: 'bg-red/15 text-red border border-red/30',
  published: 'bg-green/15 text-green border border-green/30',
  scheduled: 'bg-amber/15 text-amber border border-amber/30',
  draft: 'bg-muted/20 text-mid border border-muted/30',
}

function formatDuration(secs: number | null) {
  if (!secs) return null
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function formatViews(n: number | null) {
  if (n === null) return null
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K views`
  return `${n} views`
}

function ContentCard({ item }: { item: ContentItem }) {
  const Icon = TYPE_ICON[item.type]

  return (
    <div className="bg-panel border border-raised rounded-xl overflow-hidden hover:border-slate transition-colors group">
      {/* Thumbnail */}
      <div className={cn('aspect-video relative flex items-center justify-center', TYPE_BG[item.type])}>
        {item.thumbnail_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.thumbnail_url}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <Icon className={cn('w-10 h-10 opacity-40', TYPE_ICON_COLOR[item.type])} />
        )}
        {/* Status badge */}
        <span
          className={cn(
            'absolute top-2 left-2 text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded',
            STATUS_STYLE[item.status]
          )}
        >
          {item.status}
        </span>
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-sm text-ice font-medium line-clamp-2 mb-1">{item.title}</p>
        <div className="flex items-center gap-2 text-xs text-mid font-mono flex-wrap">
          {item.cuisine && <span>{item.cuisine}</span>}
          {item.cuisine && (item.duration_seconds || item.scheduled_at) && (
            <span>·</span>
          )}
          {item.duration_seconds && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDuration(item.duration_seconds)}
            </span>
          )}
          {item.scheduled_at && (
            <span>
              {new Date(item.scheduled_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between mt-1.5">
          <span className="text-xs text-mid font-mono">{formatViews(item.view_count)}</span>
          {item.price_cents && (
            <span className="text-xs text-sky font-mono">
              ${(item.price_cents / 100).toFixed(2)}
            </span>
          )}
          {item.access === 'free' && !item.price_cents && (
            <span className="text-xs text-mid font-mono">Free</span>
          )}
        </div>
      </div>
    </div>
  )
}

export function ContentLibrary({ stats, items }: ContentLibraryProps) {
  const [activeTab, setActiveTab] = useState<TabFilter>('all')

  const filtered =
    activeTab === 'all' ? items : items.filter((i) => i.type === activeTab)

  const countFor = (tab: TabFilter) =>
    tab === 'all' ? items.length : items.filter((i) => i.type === tab).length

  return (
    <div>
      {/* Stats strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={<Film className="w-4 h-4 text-signal" />}
          label="Total Videos"
          value={stats.totalVideos.toLocaleString()}
        />
        <StatCard
          icon={<Eye className="w-4 h-4 text-mid" />}
          label="Total Views"
          value={
            stats.totalViews >= 1000
              ? `${(stats.totalViews / 1000).toFixed(1)}K`
              : stats.totalViews.toLocaleString()
          }
        />
        <StatCard
          icon={<BookOpen className="w-4 h-4 text-green" />}
          label="Recipes Published"
          value={stats.recipesPublished.toLocaleString()}
        />
        <StatCard
          icon={<DollarSign className="w-4 h-4 text-gold" />}
          label="Content Revenue"
          value={`$${(stats.contentRevenueCents / 100).toFixed(2)}`}
        />
      </div>

      {/* Tab bar + Upload button */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-1 bg-deep rounded-lg p-1 border border-raised">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm font-sans transition-colors whitespace-nowrap',
                activeTab === tab.id
                  ? 'bg-raised text-ice'
                  : 'text-mid hover:text-ice'
              )}
            >
              {tab.label}
              <span className="ml-1.5 text-xs font-mono text-muted">
                {countFor(tab.id)}
              </span>
            </button>
          ))}
        </div>
        <Link
          href="/studio/upload"
          className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Upload
        </Link>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState tab={activeTab} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <ContentCard key={`${item.type}-${item.id}`} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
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

function EmptyState({ tab }: { tab: TabFilter }) {
  const messages: Record<TabFilter, { title: string; body: string; href: string; cta: string }> = {
    all: {
      title: 'No content yet',
      body: 'Upload your first recipe, class, or merch to get started.',
      href: '/studio/upload',
      cta: 'Upload content',
    },
    video: {
      title: 'No videos yet',
      body: 'Go live or upload a VOD to start building your library.',
      href: '/studio/go-live',
      cta: 'Go Live',
    },
    recipe: {
      title: 'No recipes yet',
      body: 'Share your recipes with your audience.',
      href: '/studio/upload',
      cta: 'Upload a recipe',
    },
    class: {
      title: 'No classes yet',
      body: 'Schedule a live, recorded, or in-person class.',
      href: '/studio/upload',
      cta: 'Create a class',
    },
    merch: {
      title: 'No merch yet',
      body: 'Create print-on-demand products or link your store.',
      href: '/studio/upload',
      cta: 'Add merch',
    },
  }

  const m = messages[tab]

  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-12 h-12 rounded-full bg-raised flex items-center justify-center mb-4">
        <FileText className="w-5 h-5 text-muted" />
      </div>
      <p className="text-ice font-medium mb-1">{m.title}</p>
      <p className="text-mid text-sm mb-6 max-w-xs">{m.body}</p>
      <Link
        href={m.href}
        className="px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
      >
        {m.cta}
      </Link>
    </div>
  )
}
