'use client'

import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { Profile } from '@/types/database'
import type { Equipment, ItemCategory } from '@/lib/quest/items'

interface PlayerHudProps {
  profile: Profile
  platformXp: number
  level: number
  equipment?: Equipment | null
}

const LEVEL_TITLES: Record<number, string> = {
  1:  'Kitchen Apprentice',
  2:  'Sous Chef Initiate',
  3:  'Flame Keeper',
  5:  'Seasoned Cook',
  8:  'Guild Member',
  10: 'Fire Tender',
  13: 'Recipe Seeker',
  16: 'Provision Master',
  20: 'Culinary Knight',
  25: 'Head Chef Aspirant',
  30: 'Guildmaster',
  40: 'Grand Culinarian',
  50: 'Legendary Chef',
  60: 'The Undying Flame',
}

function getTitle(level: number): string {
  const thresholds = Object.keys(LEVEL_TITLES).map(Number).sort((a, b) => b - a)
  for (const t of thresholds) {
    if (level >= t) return LEVEL_TITLES[t]
  }
  return 'Kitchen Apprentice'
}

function xpForLevel(level: number): number {
  return (level * level) * 100
}

function xpProgressPct(xp: number, level: number): number {
  const floor = ((level - 1) * (level - 1)) * 100
  const ceil = xpForLevel(level)
  if (level >= 60) return 100
  return Math.min(100, Math.round(((xp - floor) / (ceil - floor)) * 100))
}

const SLOT_ORDER: ItemCategory[] = ['knife', 'cookware', 'tool', 'appliance', 'apron', 'seasonal']

const SLOT_EMPTY: Record<ItemCategory, string> = {
  knife: '🔪', cookware: '🍳', tool: '🥄', appliance: '⚙️', apron: '👕', seasonal: '✨',
}

export function PlayerHud({ profile, platformXp, level, equipment }: PlayerHudProps) {
  const pct = xpProgressPct(platformXp, level)
  const title = getTitle(level)
  const nextLevel = level < 60 ? level + 1 : null
  const xpForNext = nextLevel ? xpForLevel(nextLevel) : null

  return (
    <div className="flex items-center gap-4 px-4 py-3 border-t border-quest-gold/20 bg-quest-panel">
      {/* Avatar + level */}
      <Link href="/quest/character" className="relative flex-shrink-0" title="Your kitchen">
        <div className="w-11 h-11 rounded-full overflow-hidden bg-slate border-2 border-quest-gold/40">
          {profile.avatar_url ? (
            <Image
              src={profile.avatar_url}
              alt={profile.display_name ?? 'Player'}
              width={44}
              height={44}
              className="object-cover w-full h-full"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-lg text-mid">
              {(profile.display_name ?? profile.username)[0]?.toUpperCase()}
            </div>
          )}
        </div>
        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-quest-gold flex items-center justify-center border border-quest-panel">
          <span className="font-mono text-[11px] font-bold text-quest-panel">{level}</span>
        </div>
      </Link>

      {/* Name + title + XP */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="font-sans text-base font-semibold text-ice truncate">
            {profile.display_name ?? profile.username}
          </span>
          <span className="font-serif text-sm text-quest-gold-light italic whitespace-nowrap">
            {title}
          </span>
        </div>

        {/* XP bar */}
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 rounded-full bg-quest-xp-dark overflow-hidden">
            <div
              className="h-full rounded-full bg-quest-xp transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="font-mono text-xs text-mid whitespace-nowrap">
            {platformXp.toLocaleString()} XP
            {xpForNext && <span className="text-muted"> / {xpForNext.toLocaleString()}</span>}
          </span>
        </div>
      </div>

      {/* Equipment strip */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {SLOT_ORDER.map(slot => {
          const item = equipment?.[slot]
          return (
            <div
              key={slot}
              title={item && typeof item === 'object' && 'name' in item ? (item as import('@/lib/quest/items').Item).name : `No ${slot}`}
              className={cn(
                'w-8 h-8 rounded flex items-center justify-center text-sm border transition-colors',
                item && typeof item === 'object' && 'css_value' in item
                  ? (item as import('@/lib/quest/items').Item).css_value
                  : 'bg-raised/30 border-muted/20 opacity-40'
              )}
            >
              {(item && typeof item === 'object' && 'icon' in item ? (item as import('@/lib/quest/items').Item).icon : null) ?? SLOT_EMPTY[slot]}
            </div>
          )
        })}
      </div>

      {/* Minimap */}
      <div className="flex-shrink-0 w-14 h-14 rounded border border-quest-gold/20 bg-raised/60 relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs text-muted font-mono">MAP</span>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-quest-xp shadow-[0_0_4px_rgba(120,184,32,0.8)] animate-pulse" />
        <div className="absolute top-1 left-1 w-2 h-2 border-l border-t border-quest-gold/30" />
        <div className="absolute top-1 right-1 w-2 h-2 border-r border-t border-quest-gold/30" />
        <div className="absolute bottom-1 left-1 w-2 h-2 border-l border-b border-quest-gold/30" />
        <div className="absolute bottom-1 right-1 w-2 h-2 border-r border-b border-quest-gold/30" />
      </div>
    </div>
  )
}
