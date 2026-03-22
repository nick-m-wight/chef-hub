'use client'

import { cn } from '@/lib/utils'
import type { Equipment, ItemCategory } from '@/lib/quest/items'
import { CATEGORY_LABEL } from '@/lib/quest/items'
import type { Profile } from '@/types/database'
import { xpToLevel } from '@/lib/quest/unlock-check'
import { CharacterCanvas } from '@/components/quest/character-art/CharacterCanvas'

interface CharacterPreviewProps {
  profile: Pick<Profile, 'display_name' | 'username' | 'avatar_url'>
  equipment: Equipment | null
  totalXp: number
}

const SLOT_ORDER: ItemCategory[] = ['knife', 'cookware', 'tool', 'appliance', 'apron', 'seasonal']

const SLOT_EMPTY_ICON: Record<ItemCategory, string> = {
  knife:     '🔪',
  cookware:  '🍳',
  tool:      '🥄',
  appliance: '⚙️',
  apron:     '🥼',
  seasonal:  '✨',
}

export function CharacterPreview({ profile, equipment, totalXp }: CharacterPreviewProps) {
  const level = xpToLevel(totalXp)
  const displayName = profile.display_name || profile.username || 'Chef'

  return (
    <div className="flex flex-col items-center gap-3">

      {/* Character art */}
      <CharacterCanvas
        size="md"
        apronSlug={equipment?.apron_item_id ?? null}
        knifeSlug={equipment?.knife_item_id ?? null}
        cookwareSlug={equipment?.cookware_item_id ?? null}
        toolSlug={equipment?.tool_item_id ?? null}
        applianceSlug={equipment?.appliance_item_id ?? null}
        seasonalSlug={equipment?.seasonal_item_id ?? null}
        className="drop-shadow-lg"
      />

      {/* Name + level card */}
      <div className="w-52 bg-panel border border-raised rounded-xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-raised border border-quest-gold/30 flex items-center justify-center text-lg flex-shrink-0">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatar_url} alt={displayName} className="w-full h-full object-cover rounded-full" />
          ) : (
            <span className="font-serif text-base font-bold text-ice">
              {displayName.slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <div className="font-serif text-base font-bold text-ice truncate">{displayName}</div>
          <div className="font-mono text-xs text-quest-gold">
            Level {level} · {totalXp.toLocaleString()} XP
          </div>
        </div>
      </div>

      {/* Kitchen rack */}
      <div className="w-52 bg-panel border border-raised rounded-xl overflow-hidden">
        <div className="px-3 py-2 border-b border-raised">
          <p className="font-mono text-xs text-muted uppercase tracking-widest">Your Kitchen</p>
        </div>

        <div className="divide-y divide-raised/60">
          {SLOT_ORDER.map(slot => {
            const item = equipment?.[slot]
            return (
              <div key={slot} className="flex items-center gap-2.5 px-3 py-2.5">
                {/* Slot icon */}
                <div className={cn(
                  'w-10 h-10 rounded-lg flex items-center justify-center text-lg border flex-shrink-0',
                  item ? item.css_value : 'bg-raised/40 border-muted/20 opacity-50'
                )}>
                  {item?.icon ?? SLOT_EMPTY_ICON[slot]}
                </div>

                <div className="min-w-0 flex-1">
                  <div className={cn('font-mono text-sm leading-tight', item ? 'text-ice' : 'text-muted')}>
                    {item?.name ?? 'None equipped'}
                  </div>
                  <div className="font-mono text-xs text-muted mt-0.5">
                    {CATEGORY_LABEL[slot]}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Technique unlocks */}
      {equipment && Object.values(equipment).some(v => v && typeof v === 'object' && 'unlock_technique' in v) && (
        <div className="w-52 bg-panel border border-raised rounded-xl overflow-hidden">
          <div className="px-3 py-2 border-b border-raised">
            <p className="font-mono text-xs text-muted uppercase tracking-widest">Unlocked Techniques</p>
          </div>
          <div className="divide-y divide-raised/60">
            {SLOT_ORDER.map(slot => {
              const item = equipment?.[slot]
              if (!item || typeof item !== 'object' || !('unlock_technique' in item)) return null
              return (
                <div key={slot} className="px-3 py-2">
                  <div className="font-mono text-xs text-muted mb-0.5">{CATEGORY_LABEL[slot]}</div>
                  <div className="font-sans text-xs text-mid leading-relaxed">
                    {(item as import('@/lib/quest/items').Item).unlock_technique}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
