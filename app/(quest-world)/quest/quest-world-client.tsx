'use client'

import { useState, useCallback } from 'react'
import Link from 'next/link'
import { WorldMap } from '@/components/quest/world-map'
import { QuestLog } from '@/components/quest/quest-log'
import { GuildHall } from '@/components/quest/guild-hall'
import { PlayerHud } from '@/components/quest/player-hud'
import { XpToast } from '@/components/quest/xp-toast'
import type { Profile, DailyQuest } from '@/types/database'
import type { Equipment } from '@/lib/quest/items'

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

interface QuestChef {
  id: string
  slug: string
  display_name: string
  avatar_url: string | null
}

interface Toast {
  id: number
  xp: number
  questTitle: string
  ingredientName?: string | null
  ingredientTip?: string | null
}

interface Props {
  profile: Profile
  quests: DailyQuest[]
  completedKeys: Set<string>
  platformXp: number
  level: number
  guildChefs: GuildChef[]
  equipment: Equipment | null
  questChefMap: Record<string, QuestChef>
}

export function QuestWorldClient({
  profile,
  quests,
  completedKeys: initialCompleted,
  platformXp: initialXp,
  level: initialLevel,
  guildChefs,
  equipment,
  questChefMap,
}: Props) {
  if (process.env.NEXT_PUBLIC_QUEST_ENABLED !== 'true') return null
  const [completedKeys, setCompletedKeys] = useState<Set<string>>(new Set(initialCompleted))
  const [platformXp, setPlatformXp] = useState(initialXp)
  const [level, setLevel] = useState(initialLevel)
  const [toasts, setToasts] = useState<Toast[]>([])
  let toastCounter = 0

  function xpToLevel(xp: number): number {
    return Math.min(60, Math.floor(Math.sqrt(xp / 100)) + 1)
  }

  const handleComplete = useCallback(async (
    questKey: string,
    questType: 'daily_platform' | 'chef_channel',
    chefId?: string,
  ) => {
    const quest = quests.find(q => q.quest_key === questKey)

    // DEV guest mode — simulate completion locally without hitting the API
    if (profile.id === 'dev-guest') {
      const xp = quest?.xp_reward ?? 25
      setCompletedKeys(prev => new Set([...prev, questKey]))
      setPlatformXp(prev => { const next = prev + xp; setLevel(xpToLevel(next)); return next })
      setToasts(prev => [...prev, {
        id: ++toastCounter, xp,
        questTitle: quest?.title ?? 'Quest Complete',
        ingredientName: quest?.ingredient_name,
        ingredientTip: quest?.ingredient_tip,
      }])
      return
    }

    const res = await fetch('/api/quest/complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quest_key: questKey, quest_type: questType, chef_id: chefId }),
    })

    if (res.ok) {
      const { xp_earned } = await res.json() as { xp_earned: number }
      setCompletedKeys(prev => new Set([...prev, questKey]))
      setPlatformXp(prev => {
        const next = prev + xp_earned
        setLevel(xpToLevel(next))
        return next
      })
      setToasts(prev => [...prev, {
        id: ++toastCounter,
        xp: xp_earned,
        questTitle: quest?.title ?? 'Quest Complete',
        ingredientName: quest?.ingredient_name,
        ingredientTip: quest?.ingredient_tip,
      }])
    } else if (res.status === 409) {
      // Already done — update local state silently
      setCompletedKeys(prev => new Set([...prev, questKey]))
    }
  }, [quests])

  const dismissToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const completedCount = quests.filter(q => completedKeys.has(q.quest_key)).length
  const allDone = quests.length > 0 && completedCount === quests.length

  return (
    <div className="flex flex-col h-screen bg-quest-panel overflow-hidden">
      {/* Top nav */}
      <nav className="flex items-center gap-1 px-4 py-2.5 border-b border-quest-gold/20 bg-quest-panel/95 backdrop-blur-sm z-30 flex-shrink-0">
        <div className="flex items-center gap-1 mr-4">
          <span className="text-base animate-flicker">🔥</span>
          <span className="font-serif text-sm text-quest-gold-light italic">ChefHub</span>
        </div>

        <TopNavLink href="/quest" label="Map" active />
        <TopNavLink href="/quest/character" label="Kitchen" />
        <TopNavLink href="/watch" label="The Stage" />
        <TopNavLink href="/shop" label="The Market" />

        <div className="ml-auto flex items-center gap-3">
          {allDone && (
            <span className="font-mono text-xs text-quest-xp animate-pulse">
              ✓ All quests complete!
            </span>
          )}
          <div className="font-mono text-sm text-quest-gold">
            Lv.{level} · {platformXp.toLocaleString()} XP
          </div>
          <Link href="/dashboard" className="font-mono text-sm text-mid hover:text-quest-gold transition-colors">
            {profile.display_name ?? profile.username}
          </Link>
        </div>
      </nav>

      {/* 3-column layout */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left — Guild Hall */}
        <div className="w-64 flex-shrink-0 border-r border-quest-gold/15 bg-quest-panel overflow-hidden flex flex-col">
          <GuildHall chefs={guildChefs} />
        </div>

        {/* Center — World Map */}
        <div className="flex-1 min-w-0 flex flex-col items-center justify-center p-6 bg-[radial-gradient(ellipse_at_center,rgba(201,168,76,0.04)_0%,transparent_70%)]">
          <div className="w-full max-w-lg aspect-square">
            <WorldMap />
          </div>

          {/* Daily progress strip below map */}
          <div className="mt-4 flex items-center gap-3">
            <span className="font-mono text-xs text-mid">Daily quests:</span>
            <div className="flex gap-1.5">
              {quests.map(q => (
                <div
                  key={q.quest_key}
                  className={`w-2.5 h-2.5 rounded-full border transition-all ${
                    completedKeys.has(q.quest_key)
                      ? 'bg-quest-xp border-quest-xp'
                      : 'bg-transparent border-quest-daily/40'
                  }`}
                  title={q.title}
                />
              ))}
            </div>
            <span className="font-mono text-xs text-mid">
              {completedCount}/{quests.length}
            </span>
          </div>
        </div>

        {/* Right — Quest Log */}
        <div className="w-72 flex-shrink-0 border-l border-quest-gold/15 bg-quest-panel overflow-hidden flex flex-col">
          <QuestLog
            quests={quests}
            completedKeys={completedKeys}
            chefMap={questChefMap}
            onComplete={handleComplete}
          />
        </div>
      </div>

      {/* Player HUD */}
      <PlayerHud profile={profile} platformXp={platformXp} level={level} equipment={equipment} />

      {/* XP Toasts */}
      {toasts.map(t => (
        <XpToast
          key={t.id}
          xp={t.xp}
          questTitle={t.questTitle}
          ingredientName={t.ingredientName}
          ingredientTip={t.ingredientTip}
          onDone={() => dismissToast(t.id)}
        />
      ))}
    </div>
  )
}

function TopNavLink({ href, label, active }: { href: string; label: string; active?: boolean }) {
  return (
    <Link
      href={href}
      className={`
        font-mono text-sm px-3 py-1.5 rounded transition-colors
        ${active
          ? 'text-quest-gold bg-quest-gold/10 border border-quest-gold/30'
          : 'text-mid hover:text-quest-gold-light'
        }
      `}
    >
      {label}
    </Link>
  )
}
