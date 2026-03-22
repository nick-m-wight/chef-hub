'use client'

import { ItemCard } from './item-card'
import type { Item, ItemCategory, Equipment } from '@/lib/quest/items'
import { xpToLevel } from '@/lib/quest/unlock-check'

interface ItemGridProps {
  items: Item[]
  inventoryIds: Set<string> | string[]
  equipment: Equipment | null
  totalXp: number
  questStreak: number
  category: ItemCategory
  onEquip: (item: Item) => void
  onUnequip: (item: Item) => void
}

const SLOT_KEY: Record<ItemCategory, keyof Equipment> = {
  knife:     'knife_item_id',
  cookware:  'cookware_item_id',
  tool:      'tool_item_id',
  appliance: 'appliance_item_id',
  apron:     'apron_item_id',
  seasonal:  'seasonal_item_id',
}

export function ItemGrid({
  items,
  inventoryIds,
  equipment,
  totalXp,
  questStreak,
  category,
  onEquip,
  onUnequip,
}: ItemGridProps) {
  const filtered = items.filter(i => i.category === category)
  const level = xpToLevel(totalXp)
  const inventorySet = inventoryIds instanceof Set ? inventoryIds : new Set(inventoryIds)

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
      {filtered.map(item => {
        const owned = inventorySet.has(item.id)
        const slotKey = SLOT_KEY[category]
        const equipped = equipment?.[slotKey] === item.id

        let unlockHint: string | undefined
        if (!owned) {
          if (item.unlock_xp_level !== null) {
            const needed = item.unlock_xp_level - level
            unlockHint = needed > 0
              ? `Level ${item.unlock_xp_level} (${needed} more)`
              : `Level ${item.unlock_xp_level}`
          } else if (item.unlock_quest_streak !== null) {
            const needed = item.unlock_quest_streak - questStreak
            unlockHint = needed > 0
              ? `${item.unlock_quest_streak}-day streak (${needed} more)`
              : `${item.unlock_quest_streak}-day streak`
          }
        }

        return (
          <ItemCard
            key={item.id}
            item={item}
            owned={owned}
            equipped={equipped}
            unlockHint={unlockHint}
            onEquip={onEquip}
            onUnequip={onUnequip}
          />
        )
      })}
    </div>
  )
}
