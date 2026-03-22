'use client'

import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface GuildChef {
  id: string
  slug: string
  display_name: string
  avatar_url: string | null
  tagline: string | null
  is_live: boolean
  is_followed: boolean
  is_subscribed: boolean
  channelXp: number
  channelLevel: number
  questsCompleted: number
  visibilityScore: number
}

interface GuildHallProps {
  chefs: GuildChef[]
  loading?: boolean
}

export function GuildHall({ chefs, loading }: GuildHallProps) {
  // Sort: live first, then subscribed, then by quests completed
  const sorted = [...chefs].sort((a, b) => {
    if (a.is_live !== b.is_live) return a.is_live ? -1 : 1
    if (a.is_subscribed !== b.is_subscribed) return a.is_subscribed ? -1 : 1
    return b.questsCompleted - a.questsCompleted
  })

  const subCount = chefs.filter(c => c.is_subscribed).length
  const followCount = chefs.filter(c => c.is_followed && !c.is_subscribed).length

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-quest-gold/20">
        <span className="text-base">⚔️</span>
        <h2 className="font-mono text-xs font-semibold text-quest-gold tracking-widest uppercase">Guild Hall</h2>
        <div className="ml-auto flex items-center gap-2 font-mono text-[10px]">
          {subCount > 0 && <span className="text-amber">👑 {subCount}</span>}
          {followCount > 0 && <span className="text-mid">♥ {followCount}</span>}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="space-y-2 p-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 rounded-lg bg-raised/60 animate-pulse" />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 px-4 py-8 text-center">
            <div className="text-3xl opacity-40">⚔️</div>
            <p className="font-mono text-xs text-mid">No chefs in your guild yet.</p>
            <Link
              href="/watch"
              className="font-mono text-xs text-quest-gold/70 hover:text-quest-gold transition-colors"
            >
              Find your first chef →
            </Link>
          </div>
        ) : (
          <div className="space-y-1.5 p-3">
            {sorted.map(chef => <ChefEntry key={chef.id} chef={chef} />)}
          </div>
        )}
      </div>

      {/* Footer — quick links */}
      <div className="border-t border-quest-gold/15 px-4 py-2.5 flex gap-3">
        <Link href="/watch" className="font-mono text-[10px] text-muted hover:text-quest-gold transition-colors">
          + Follow chefs
        </Link>
        <Link href="/subscribe" className="font-mono text-[10px] text-muted hover:text-amber transition-colors">
          + Subscribe
        </Link>
      </div>
    </div>
  )
}

function ChefEntry({ chef }: { chef: GuildChef }) {
  const isSubscribed = chef.is_subscribed
  const hasEngagement = chef.questsCompleted > 0

  return (
    <Link
      href={`/chef/${chef.slug}`}
      className={cn(
        'flex items-start gap-2.5 rounded-lg border px-3 py-2.5 transition-all group',
        isSubscribed
          ? 'border-amber/25 bg-amber/5 hover:border-amber/45 hover:bg-amber/10'
          : hasEngagement
          ? 'border-quest-gold/20 bg-raised/40 hover:border-quest-gold/40 hover:bg-slate/50'
          : 'border-raised/80 bg-raised/20 hover:border-quest-gold/25 hover:bg-slate/40'
      )}
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0 mt-0.5">
        <div className={cn(
          'w-9 h-9 rounded-full overflow-hidden border',
          isSubscribed ? 'border-amber/50' : 'border-quest-gold/20',
        )}>
          {chef.avatar_url ? (
            <Image src={chef.avatar_url} alt={chef.display_name} width={36} height={36} className="object-cover w-full h-full" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sm bg-slate text-mid">
              {chef.display_name[0]}
            </div>
          )}
        </div>
        {chef.is_live && (
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-red border-2 border-quest-panel animate-pulse" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className={cn(
            'font-sans text-sm font-medium truncate transition-colors',
            isSubscribed ? 'text-amber' : 'text-ice group-hover:text-quest-gold',
          )}>
            {chef.display_name}
          </span>
          {isSubscribed && <span title="Subscribed" className="text-[11px] flex-shrink-0">👑</span>}
          {chef.is_live && <span className="font-mono text-[10px] text-red font-semibold tracking-wider flex-shrink-0">LIVE</span>}
        </div>

        <div className="font-mono text-[10px] text-muted leading-tight">
          {hasEngagement
            ? `${chef.questsCompleted} skill${chef.questsCompleted !== 1 ? 's' : ''} learned`
            : isSubscribed
            ? 'Subscribed'
            : 'Following'}
        </div>

        {chef.visibilityScore > 0 && (
          <div className="flex items-center gap-1.5 mt-1.5">
            <div className="flex-1 h-0.5 rounded-full bg-raised overflow-hidden">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-700',
                  isSubscribed ? 'bg-amber/60' : 'bg-quest-gold/40',
                )}
                style={{ width: `${Math.min(100, Math.round((chef.visibilityScore / 50) * 100))}%` }}
              />
            </div>
            <span className="font-mono text-[10px] text-muted whitespace-nowrap">Trending</span>
          </div>
        )}
      </div>

      {/* Channel level badge */}
      {chef.channelLevel > 1 && (
        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-raised border border-quest-gold/20 flex items-center justify-center mt-0.5">
          <span className="font-mono text-[10px] text-quest-gold">{chef.channelLevel}</span>
        </div>
      )}
    </Link>
  )
}
