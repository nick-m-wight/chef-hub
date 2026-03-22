import { cn } from '@/lib/utils'
import type { ItemRarity } from '@/lib/quest/items'
import { RARITY_COLOR, RARITY_BG } from '@/lib/quest/items'

export function RarityBadge({ rarity, className }: { rarity: ItemRarity; className?: string }) {
  return (
    <span
      className={cn(
        'font-mono text-[10px] px-1.5 py-0.5 rounded border capitalize',
        RARITY_BG[rarity],
        RARITY_COLOR[rarity],
        className
      )}
    >
      {rarity}
    </span>
  )
}
