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
  FileText,
  Clock,
  Utensils,
  Plus,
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

const NEW_HREF: Record<TabFilter, string> = {
  all:    '/studio/upload',
  video:  '/studio/upload',
  recipe: '/studio/upload',
  class:  '/studio/upload',
  merch:  '/studio/upload',
}

const NEW_LABEL: Record<TabFilter, string> = {
  all:    'New',
  video:  'New video',
  recipe: 'New recipe',
  class:  'New class',
  merch:  'New product',
}

const RANK_STYLE = [
  'bg-gold/20 text-gold border-gold/40',
  'bg-mid/20 text-ice border-mid/40',
  'bg-amber/15 text-amber border-amber/30',
]
const RANK_LABEL = ['#1', '#2', '#3']

function itemHref(item: ContentItem): string {
  if (item.type === 'merch')   return `/studio/merch/${item.id}/edit`
  if (item.type === 'recipe')  return `/studio/recipes/${item.id}/edit`
  if (item.type === 'video')   return `/studio/videos/${item.id}/edit`
  if (item.type === 'class')   return `/studio/classes`
  return `/studio`
}

function ContentCard({ item, rank }: { item: ContentItem; rank?: number }) {
  const Icon = TYPE_ICON[item.type]
  const showRank = rank !== undefined && rank < 3

  return (
    <Link href={itemHref(item)} className="bg-panel border border-raised rounded-xl overflow-hidden hover:border-slate transition-colors group block">
      {/* Thumbnail */}
      <div className={cn('aspect-video relative flex items-center justify-center', TYPE_BG[item.type])}>
        {item.thumbnail_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover" />
        ) : (
          <Icon className={cn('w-10 h-10 opacity-60', TYPE_ICON_COLOR[item.type])} />
        )}

        {/* Status badge */}
        <span className={cn(
          'absolute top-2 left-2 text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded',
          STATUS_STYLE[item.status]
        )}>
          {item.status}
        </span>

        {/* Rank badge */}
        {showRank && (
          <span className={cn(
            'absolute top-2 right-2 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border',
            RANK_STYLE[rank]
          )}>
            {RANK_LABEL[rank]}
          </span>
        )}

        {/* View count overlay on thumbnail for videos */}
        {item.type === 'video' && item.view_count !== null && (
          <div className="absolute bottom-2 right-2 flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-sm">
            <Eye className="w-2.5 h-2.5 text-ice/80" />
            <span className="text-[10px] font-mono text-ice/80">
              {item.view_count >= 1000 ? `${(item.view_count / 1000).toFixed(1)}K` : item.view_count} views
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 space-y-2">
        <p className="text-sm text-ice font-medium line-clamp-2 leading-snug">{item.title}</p>

        {/* Meta row */}
        <div className="flex items-center gap-2 text-xs font-mono flex-wrap">
          {item.cuisine && <span className="text-sky">{item.cuisine}</span>}
          {item.duration_seconds && (
            <span className="flex items-center gap-1 text-ice/50">
              <Clock className="w-3 h-3" />
              {formatDuration(item.duration_seconds)}
            </span>
          )}
          {item.scheduled_at && (
            <span className="text-ice/50">
              {new Date(item.scheduled_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
          {item.product_type && (
            <span className="text-sky capitalize">{item.product_type}</span>
          )}
        </div>

        {/* Bottom row — access tier + price */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {item.access === 'subscribers' && (
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-signal/15 text-signal border border-signal/25">
                Subscribers
              </span>
            )}
            {item.access === 'paid' && (
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gold/10 text-gold border border-gold/25">
                Paid
              </span>
            )}
            {item.access === 'free' && (
              <span className="text-[10px] font-mono text-ice/40">Free</span>
            )}
            {item.tier && item.tier !== 'free' && (
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber/10 text-amber border border-amber/25 capitalize">
                {item.tier}
              </span>
            )}
          </div>
          {item.price_cents && item.price_cents > 0 && (
            <span className="text-xs font-serif text-ice font-bold">
              ${(item.price_cents / 100).toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}

export function ContentLibrary({ stats, items }: ContentLibraryProps) {
  const [activeTab, setActiveTab] = useState<TabFilter>('all')

  const filtered = (activeTab === 'all' ? items : items.filter((i) => i.type === activeTab))
    .filter((i) => i.status !== 'draft')
    .slice()
    .sort((a, b) => b.performance_score - a.performance_score)

  const countFor = (tab: TabFilter) =>
    tab === 'all'
      ? items.filter((i) => i.status !== 'draft').length
      : items.filter((i) => i.type === tab && i.status !== 'draft').length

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

      {/* Tab bar + New button */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex gap-1 bg-deep rounded-lg p-1 border border-raised w-fit">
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
          href={NEW_HREF[activeTab]}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          {NEW_LABEL[activeTab]}
        </Link>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState tab={activeTab} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item, idx) => (
            <ContentCard key={`${item.type}-${item.id}`} item={item} rank={idx} />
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
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <span className="text-xs font-mono text-ice/50 uppercase tracking-wider">{label}</span>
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
