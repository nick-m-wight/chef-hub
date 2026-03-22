'use client'

import { cn } from '@/lib/utils'
import { RarityBadge } from './rarity-badge'
import type { Item } from '@/lib/quest/items'

interface ItemCardProps {
  item: Item
  owned: boolean
  equipped: boolean
  onEquip?: (item: Item) => void
  onUnequip?: (item: Item) => void
  unlockHint?: string
}

export function ItemCard({ item, owned, equipped, onEquip, onUnequip, unlockHint }: ItemCardProps) {
  const handleClick = () => {
    if (!owned) return
    if (equipped) onUnequip?.(item)
    else onEquip?.(item)
  }

  return (
    <div
      onClick={handleClick}
      className={cn(
        'relative rounded-xl border p-3 flex flex-col gap-2 transition-all duration-150',
        owned
          ? 'cursor-pointer hover:border-quest-gold/50 hover:bg-slate/50'
          : 'opacity-50 cursor-not-allowed',
        equipped
          ? 'border-quest-gold/60 bg-quest-gold/5 shadow-[0_0_8px_rgba(201,168,76,0.15)]'
          : 'border-raised bg-panel'
      )}
    >
      {/* Icon */}
      <div className={cn(
        'w-12 h-12 rounded-lg flex items-center justify-center text-2xl border',
        item.css_value
      )}>
        {item.icon ?? '?'}
      </div>

      {/* Name + rarity */}
      <div>
        <div className={cn('font-mono text-base font-semibold leading-tight', owned ? 'text-ice' : 'text-mid')}>
          {item.name}
        </div>
        <div className="mt-1">
          <RarityBadge rarity={item.rarity} />
        </div>
      </div>

      {/* Technique unlock */}
      <p className="font-sans text-sm text-mid leading-relaxed flex-1 italic">
        Unlocks: {item.unlock_technique}
      </p>

      {/* Unlock hint for locked items */}
      {!owned && unlockHint && (
        <div className="font-mono text-sm text-muted border-t border-raised pt-1.5 mt-0.5">
          🔒 {unlockHint}
        </div>
      )}

      {/* Equipped chip */}
      {equipped && (
        <div className="absolute top-2 right-2 font-mono text-xs text-quest-gold bg-quest-gold/15 border border-quest-gold/30 rounded px-1.5 py-0.5">
          Equipped
        </div>
      )}
    </div>
  )
}
