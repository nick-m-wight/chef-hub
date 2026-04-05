'use client'

import { useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import type { DailyQuest } from '@/types/database'

interface QuestChef {
  id: string
  slug: string
  display_name: string
  avatar_url: string | null
}

interface QuestLogProps {
  quests: DailyQuest[]
  completedKeys: Set<string>
  chefMap: Record<string, QuestChef>   // chef_id → chef data
  onComplete: (questKey: string, questType: 'daily_platform' | 'chef_channel', chefId?: string) => Promise<void>
  loading?: boolean
}

const QUEST_TYPE_STYLE = {
  tutorial:       { dot: 'bg-muted',       label: 'Tutorial',      labelCls: 'text-muted' },
  platform_skill: { dot: 'bg-quest-daily', label: 'Skill',         labelCls: 'text-quest-daily' },
  chef_skill:     { dot: 'bg-amber',       label: "Chef's Quest",  labelCls: 'text-amber' },
  // legacy compat
  daily_platform: { dot: 'bg-quest-daily', label: 'Daily',         labelCls: 'text-quest-daily' },
  chef_channel:   { dot: 'bg-amber',       label: "Chef's Quest",  labelCls: 'text-amber' },
}

function getQuestStyle(qt: string | null) {
  return QUEST_TYPE_STYLE[qt as keyof typeof QUEST_TYPE_STYLE] ?? QUEST_TYPE_STYLE.platform_skill
}

export function QuestLog({ quests, completedKeys, chefMap, onComplete, loading }: QuestLogProps) {
  if (process.env.NEXT_PUBLIC_QUEST_ENABLED !== 'true') return null

  const [completing, setCompleting] = useState<string | null>(null)

  async function handleComplete(quest: DailyQuest) {
    if (completedKeys.has(quest.quest_key) || completing) return
    setCompleting(quest.quest_key)
    try {
      const isChefQuest = quest.quest_type === 'chef_skill' || !!quest.chef_id
      await onComplete(
        quest.quest_key,
        isChefQuest ? 'chef_channel' : 'daily_platform',
        quest.chef_id ?? undefined,
      )
    } finally {
      setCompleting(null)
    }
  }

  // Separate tutorial/skill quests and chef quests
  const platformQuests = quests.filter(q => q.quest_type !== 'chef_skill' && !q.chef_id)
  const chefQuests     = quests.filter(q => q.quest_type === 'chef_skill' || !!q.chef_id)

  const doneCount = quests.filter(q => completedKeys.has(q.quest_key)).length

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-quest-gold/20">
        <span className="text-base">📋</span>
        <h2 className="font-mono text-xs font-semibold text-quest-gold tracking-widest uppercase">Quest Log</h2>
        <span className="font-mono text-xs text-mid ml-auto">{doneCount}/{quests.length}</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="space-y-2 p-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-20 rounded-lg bg-raised/60 animate-pulse" />
            ))}
          </div>
        ) : quests.length === 0 ? (
          <div className="text-mid font-mono text-xs text-center py-8 px-4">
            No quests today. Check back tomorrow.
          </div>
        ) : (
          <>
            {/* Real cooking skill quests */}
            {platformQuests.length > 0 && (
              <QuestSection
                title="Today's Skills"
                icon="🔥"
                titleColor="text-quest-daily"
                quests={platformQuests}
                completedKeys={completedKeys}
                completing={completing}
                chefMap={chefMap}
                onComplete={handleComplete}
              />
            )}

            {/* Chef-tagged quests */}
            {chefQuests.length > 0 && (
              <QuestSection
                title="Chef Challenges"
                icon="⚔️"
                titleColor="text-amber"
                quests={chefQuests}
                completedKeys={completedKeys}
                completing={completing}
                chefMap={chefMap}
                onComplete={handleComplete}
              />
            )}

            {chefQuests.length === 0 && (
              <div className="px-3 pt-2 pb-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-amber/50" />
                  <span className="font-mono text-xs text-amber/70 tracking-widest uppercase font-semibold">
                    Chef Challenges
                  </span>
                </div>
                <div className="rounded-lg border border-amber/15 bg-raised/30 px-3 py-3">
                  <p className="font-sans text-xs text-mid leading-relaxed">
                    Chefs post skill challenges when they publish new content.
                    Follow more chefs to unlock their cooking quests here.
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function QuestSection({
  title, icon, titleColor, quests, completedKeys, completing, chefMap, onComplete,
}: {
  title: string
  icon: string
  titleColor: string
  quests: DailyQuest[]
  completedKeys: Set<string>
  completing: string | null
  chefMap: Record<string, QuestChef>
  onComplete: (q: DailyQuest) => void
}) {
  return (
    <div className="px-3 pt-3 pb-2">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-sm leading-none">{icon}</span>
        <span className={cn('font-mono text-xs tracking-widest uppercase font-semibold', titleColor)}>
          {title}
        </span>
      </div>
      <div className="space-y-2">
        {quests.map(quest => (
          <QuestCard
            key={quest.id}
            quest={quest}
            done={completedKeys.has(quest.quest_key)}
            isCompleting={completing === quest.quest_key}
            chef={quest.chef_id ? chefMap[quest.chef_id] : null}
            onClick={() => onComplete(quest)}
          />
        ))}
      </div>
    </div>
  )
}

function QuestCard({
  quest, done, isCompleting, chef, onClick,
}: {
  quest: DailyQuest
  done: boolean
  isCompleting: boolean
  chef: QuestChef | null | undefined
  onClick: () => void
}) {
  const style = getQuestStyle(quest.quest_type)
  const isChef = quest.quest_type === 'chef_skill' || !!quest.chef_id

  return (
    <button
      onClick={onClick}
      disabled={done || isCompleting}
      className={cn(
        'w-full text-left rounded-lg border transition-all duration-150 overflow-hidden group',
        done
          ? 'border-quest-gold/15 bg-raised/30 opacity-60 cursor-default'
          : isChef
            ? 'border-amber/25 bg-raised/60 hover:border-amber/50 hover:bg-slate/60 cursor-pointer active:scale-[0.99]'
            : 'border-quest-daily/25 bg-raised/60 hover:border-quest-daily/50 hover:bg-slate/60 cursor-pointer active:scale-[0.99]'
      )}
    >
      {/* Chef attribution strip */}
      {chef && !done && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-amber/8 border-b border-amber/15">
          <div className="w-4 h-4 rounded-full overflow-hidden bg-slate border border-amber/30 flex-shrink-0">
            {chef.avatar_url ? (
              <Image src={chef.avatar_url} alt={chef.display_name} width={16} height={16} className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[8px] text-amber">
                {chef.display_name[0]}
              </div>
            )}
          </div>
          <span className="font-mono text-[10px] text-amber">
            {chef.display_name} · completing boosts their rank
          </span>
        </div>
      )}

      <div className="px-3 py-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            {/* Quest type tag + title */}
            <div className="flex items-center gap-1.5 mb-0.5">
              {done ? (
                <span className="text-quest-xp text-xs">✓</span>
              ) : (
                <div className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0 mt-0.5', style.dot)} />
              )}
              <span className={cn('font-sans text-sm font-medium truncate', done ? 'text-mid line-through' : 'text-ice')}>
                {quest.title}
              </span>
            </div>

            {/* Description */}
            <p className="font-sans text-xs text-mid leading-relaxed pl-3">
              {quest.description}
            </p>

            {/* Technique tag */}
            {quest.technique_item_slug && !done && (
              <div className="pl-3 mt-1">
                <span className="font-mono text-[10px] text-quest-gold/70 bg-quest-gold/8 border border-quest-gold/15 rounded px-1.5 py-0.5">
                  🔧 {quest.technique_item_slug.replace(/-/g, ' ')}
                </span>
              </div>
            )}

            {/* Ingredient tip */}
            {quest.ingredient_name && !done && (
              <div className="pl-3 mt-1 font-mono text-[10px] text-green">
                🌿 {quest.ingredient_name}
              </div>
            )}
          </div>

          {/* XP reward */}
          <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
            <div className={cn('font-mono text-sm font-bold', done ? 'text-mid' : isChef ? 'text-amber' : 'text-quest-gold')}>
              +{quest.xp_reward} XP
            </div>
            {quest.platform_points > 0 && !done && (
              <div className={cn('font-mono text-[10px]', style.labelCls)}>
                +{quest.platform_points} pts
              </div>
            )}
          </div>
        </div>

        {isCompleting && (
          <div className="mt-2 h-0.5 rounded-full bg-quest-gold/20 overflow-hidden">
            <div className="h-full bg-quest-gold animate-pulse w-full" />
          </div>
        )}
      </div>
    </button>
  )
}
