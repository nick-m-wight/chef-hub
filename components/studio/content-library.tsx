'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Film,
  Users,
  Package,
  Eye,
  FileText,
  Clock,
  Utensils,
  Plus,
  Trash2,
  Check,
  X,
  Loader2,
  Pencil,
  Play,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ContentItem, ContentItemType, ContentStatus } from '@/lib/data/studio'

interface ContentLibraryProps {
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

function ThumbnailImage({ item }: { item: ContentItem }) {
  const Icon = TYPE_ICON[item.type]
  const [imgFailed, setImgFailed] = useState(false)

  const isLive = item.status === 'live'
  const src = item.thumbnail_url
    ?? (item.type === 'video' && item.mux_playback_id && !imgFailed
        ? `https://image.mux.com/${item.mux_playback_id}/thumbnail.jpg${isLive ? '' : '?time=5'}`
        : null)

  if (src && !imgFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={item.title}
        className="w-full h-full object-cover"
        onError={() => setImgFailed(true)}
      />
    )
  }
  return <Icon className={cn('w-10 h-10 opacity-60', TYPE_ICON_COLOR[item.type])} />
}

function CardThumbnail({ item, rank, isSelectable, selected }: {
  item: ContentItem
  rank?: number
  isSelectable: boolean
  selected: boolean
}) {
  const showRank = rank !== undefined && rank < 3
  return (
    <div className={cn('aspect-video relative flex items-center justify-center overflow-hidden', TYPE_BG[item.type])}>
      <ThumbnailImage item={item} />
      <span className={cn('absolute top-2 left-2 text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded z-10', STATUS_STYLE[item.status])}>
        {item.status}
      </span>
      {showRank && !isSelectable && (
        <span className={cn('absolute top-2 right-2 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border z-10', RANK_STYLE[rank!])}>
          {RANK_LABEL[rank!]}
        </span>
      )}
      {item.type === 'video' && item.view_count !== null && !isSelectable && (
        <div className="absolute bottom-2 right-2 flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-sm z-10">
          <Eye className="w-2.5 h-2.5 text-ice/80" />
          <span className="text-[10px] font-mono text-ice/80">
            {item.view_count >= 1000 ? `${(item.view_count / 1000).toFixed(1)}K` : item.view_count} views
          </span>
        </div>
      )}
      {isSelectable && (
        <div className={cn('absolute inset-0 flex items-center justify-center transition-colors', selected ? 'bg-signal/25' : 'bg-black/30 hover:bg-black/20')}>
          <div className={cn('w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors', selected ? 'bg-signal border-signal' : 'bg-black/50 border-white/60')}>
            {selected && <Check className="w-3.5 h-3.5 text-white" />}
          </div>
        </div>
      )}
    </div>
  )
}

function CardInfo({ item }: { item: ContentItem }) {
  return (
    <div className="p-3 space-y-2">
      <p className="text-sm text-ice font-medium line-clamp-2 leading-snug">{item.title}</p>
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
        {item.product_type && <span className="text-sky capitalize">{item.product_type}</span>}
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {item.access === 'subscribers' && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-signal/15 text-signal border border-signal/25">Subscribers</span>
          )}
          {item.access === 'paid' && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gold/10 text-gold border border-gold/25">Paid</span>
          )}
          {item.access === 'free' && <span className="text-[10px] font-mono text-ice/40">Free</span>}
          {item.tier && item.tier !== 'free' && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber/10 text-amber border border-amber/25 capitalize">{item.tier}</span>
          )}
        </div>
        {item.price_cents && item.price_cents > 0 && (
          <span className="text-xs font-serif text-ice font-bold">${(item.price_cents / 100).toFixed(2)}</span>
        )}
      </div>
    </div>
  )
}

function ContentCard({
  item,
  rank,
  selectMode,
  selected,
  onToggle,
}: {
  item: ContentItem
  rank?: number
  selectMode: boolean
  selected: boolean
  onToggle: () => void
}) {
  const isSelectable = item.type === 'video' && selectMode

  // Video select mode
  if (isSelectable) {
    return (
      <div
        onClick={onToggle}
        className={cn('bg-panel border rounded-xl overflow-hidden cursor-pointer transition-colors', selected ? 'border-signal ring-1 ring-signal' : 'border-raised hover:border-slate')}
      >
        <CardThumbnail item={item} rank={rank} isSelectable selected={selected} />
        <CardInfo item={item} />
      </div>
    )
  }

  // Video non-select: thumbnail links to watch, explicit Watch/Edit buttons
  // Avoids nested <a> tags while making watching the primary action
  if (item.type === 'video') {
    return (
      <div className="bg-panel border border-raised rounded-xl overflow-hidden hover:border-slate transition-colors">
        <Link href={`/watch/${item.id}`} className="block">
          <CardThumbnail item={item} rank={rank} isSelectable={false} selected={false} />
        </Link>
        <CardInfo item={item} />
        <div className="px-3 pb-3 flex gap-2">
          <Link
            href={`/watch/${item.id}`}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-mono bg-signal/10 border border-signal/25 text-signal rounded-lg hover:bg-signal/20 transition-colors"
          >
            <Play className="w-3 h-3 fill-current" /> Watch
          </Link>
          <Link
            href={`/studio/videos/${item.id}/edit`}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-mono bg-raised border border-raised text-mid rounded-lg hover:text-ice transition-colors"
          >
            <Pencil className="w-3 h-3" /> Edit
          </Link>
        </div>
      </div>
    )
  }

  // All other content types
  return (
    <Link href={itemHref(item)} className="bg-panel border border-raised rounded-xl overflow-hidden hover:border-slate transition-colors group block">
      <CardThumbnail item={item} rank={rank} isSelectable={false} selected={false} />
      <CardInfo item={item} />
    </Link>
  )
}

export function ContentLibrary({ items }: ContentLibraryProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<TabFilter>('all')
  const [selectMode, setSelectMode] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [showConfirm, setShowConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const filtered = (activeTab === 'all' ? items : items.filter((i) => i.type === activeTab))
    .filter((i) => i.status !== 'draft')
    .slice()
    .sort((a, b) => b.performance_score - a.performance_score)

  const countFor = (tab: TabFilter) =>
    tab === 'all'
      ? items.filter((i) => i.status !== 'draft').length
      : items.filter((i) => i.type === tab && i.status !== 'draft').length

  function exitSelect() {
    setSelectMode(false)
    setSelected(new Set())
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function deleteSelected() {
    setDeleting(true)
    try {
      await Promise.all(
        [...selected].map((id) => fetch(`/api/videos/${id}`, { method: 'DELETE' }))
      )
      exitSelect()
      setShowConfirm(false)
      router.refresh()
    } finally {
      setDeleting(false)
    }
  }

  const selectableCount = filtered.filter((i) => i.type === 'video').length

  return (
    <div>
      {/* Tab bar + actions */}
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 mb-6 py-3 -mx-8 px-8 bg-deep/90 backdrop-blur-sm border-b border-raised/50">
        <div className="flex gap-1 bg-deep rounded-lg p-1 border border-raised w-fit">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); exitSelect() }}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm font-sans transition-colors whitespace-nowrap',
                activeTab === tab.id ? 'bg-raised text-ice' : 'text-mid hover:text-ice'
              )}
            >
              {tab.label}
              <span className="ml-1.5 text-xs font-mono text-muted">{countFor(tab.id)}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {selectMode ? (
            <>
              {selected.size > 0 && (
                <button
                  onClick={() => setShowConfirm(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-red/10 border border-red/30 text-red rounded-lg text-sm font-sans hover:bg-red/20 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete {selected.size}
                </button>
              )}
              <button
                onClick={exitSelect}
                className="flex items-center gap-1.5 px-3 py-2 bg-raised border border-raised text-mid rounded-lg text-sm hover:text-ice transition-colors"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
            </>
          ) : (
            <>
              {selectableCount > 0 && (
                <button
                  onClick={() => setSelectMode(true)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-raised border border-raised text-mid rounded-lg text-sm hover:text-ice transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Select
                </button>
              )}
              <Link
                href={NEW_HREF[activeTab]}
                className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors font-medium shadow-sm"
              >
                <Plus className="w-4 h-4" />
                {NEW_LABEL[activeTab]}
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState tab={activeTab} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item, idx) => (
            <ContentCard
              key={`${item.type}-${item.id}`}
              item={item}
              rank={idx}
              selectMode={selectMode}
              selected={selected.has(item.id)}
              onToggle={() => toggleSelect(item.id)}
            />
          ))}
        </div>
      )}

      {/* Delete confirmation modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-panel border border-raised rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red/10 border border-red/20 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-red" />
              </div>
              <h3 className="text-ice font-semibold">
                Delete {selected.size} video{selected.size !== 1 ? 's' : ''}?
              </h3>
            </div>
            <p className="text-mid text-sm leading-relaxed">
              This will permanently remove {selected.size === 1 ? 'this video' : 'these videos'} from Mux and cannot be undone.
            </p>
            <div className="flex gap-3 justify-end pt-1">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={deleting}
                className="px-4 py-2 bg-raised border border-raised text-mid rounded-lg text-sm hover:text-ice transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={deleteSelected}
                disabled={deleting}
                className="flex items-center gap-2 px-4 py-2 bg-red text-white rounded-lg text-sm font-sans hover:bg-red/90 transition-colors disabled:opacity-50"
              >
                {deleting ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Deleting…</>
                ) : (
                  <><Trash2 className="w-4 h-4" /> Delete</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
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
