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
  channelXp: number
  channelLevel: number
  questsCompleted: number    // quests viewer has completed for this chef
  visibilityScore: number    // chef's engagement score (from chef_visibility_scores)
}

interface GuildHallProps {
  chefs: GuildChef[]
  loading?: boolean
}

export function GuildHall({ chefs, loading }: GuildHallProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-quest-gold/20">
        <span className="text-base">⚔️</span>
        <h2 className="font-mono text-xs font-semibold text-quest-gold tracking-widest uppercase">Guild Hall</h2>
        <span className="font-mono text-xs text-mid ml-auto">Your Chefs</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="space-y-2 p-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 rounded-lg bg-raised/60 animate-pulse" />
            ))}
          </div>
        ) : chefs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 px-4 py-8 text-center">
            <div className="text-3xl opacity-40">⚔️</div>
            <p className="font-mono text-xs text-mid">No chefs in your guild yet.</p>
            <Link
              href="/watch"
              className="font-mono text-xs text-quest-daily hover:text-quest-gold transition-colors"
            >
              Find your first chef →
            </Link>
          </div>
        ) : (
          <div className="space-y-1.5 p-3">
            {/* Sort: chefs viewer has actively learned from first */}
            {[...chefs].sort((a, b) => b.questsCompleted - a.questsCompleted).map(chef => (
              <ChefEntry key={chef.id} chef={chef} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function ChefEntry({ chef }: { chef: GuildChef }) {
  const hasEngagement = chef.questsCompleted > 0

  return (
    <Link
      href={`/chef/${chef.slug}`}
      className={cn(
        'flex items-start gap-3 rounded-lg border px-3 py-2.5 transition-all group',
        hasEngagement
          ? 'border-amber/20 bg-amber/5 hover:border-amber/40 hover:bg-slate/50'
          : 'border-quest-gold/15 bg-raised/50 hover:border-quest-gold/35 hover:bg-slate/50'
      )}
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0 mt-0.5">
        <div className={cn(
          'w-9 h-9 rounded-full overflow-hidden border',
          hasEngagement ? 'border-amber/40' : 'border-quest-gold/20'
        )}>
          {chef.avatar_url ? (
            <Image
              src={chef.avatar_url}
              alt={chef.display_name}
              width={36}
              height={36}
              className="object-cover w-full h-full"
            />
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
            hasEngagement ? 'text-amber group-hover:text-amber/80' : 'text-ice group-hover:text-quest-gold-light'
          )}>
            {chef.display_name}
          </span>
          {chef.is_live && (
            <span className="font-mono text-[10px] text-red font-semibold tracking-wider flex-shrink-0">LIVE</span>
          )}
        </div>

        {/* Engagement stat */}
        {hasEngagement ? (
          <div className="font-mono text-[10px] text-amber/80">
            {chef.questsCompleted} skill{chef.questsCompleted !== 1 ? 's' : ''} learned from them
          </div>
        ) : (
          <div className="font-mono text-[10px] text-muted">
            Complete quests to boost their rank
          </div>
        )}

        {/* Visibility bar — shows how this chef is trending platform-wide */}
        {chef.visibilityScore > 0 && (
          <div className="flex items-center gap-1.5 mt-1.5">
            <div className="flex-1 h-0.5 rounded-full bg-raised overflow-hidden">
              <div
                className="h-full rounded-full bg-amber/60 transition-all duration-700"
                style={{ width: `${Math.min(100, Math.round((chef.visibilityScore / 50) * 100))}%` }}
              />
            </div>
            <span className="font-mono text-[10px] text-muted whitespace-nowrap">
              Trending
            </span>
          </div>
        )}
      </div>
    </Link>
  )
}
