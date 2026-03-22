'use client'

import { useState, useCallback } from 'react'
import { CharacterCanvas } from '@/components/quest/character-art/CharacterCanvas'
import { cn } from '@/lib/utils'
import type { Item, Equipment, ItemCategory } from '@/lib/quest/items'
import { RARITY_COLOR } from '@/lib/quest/items'
import type { Profile } from '@/types/database'
import { xpToLevel } from '@/lib/quest/unlock-check'

interface Props {
  profile: Pick<Profile, 'id' | 'display_name' | 'username' | 'avatar_url'>
  items: Item[]
  inventoryItemIds: string[]
  equipment: Equipment | null
  totalXp: number
  questStreak: number
}

const SLOT_ID_KEY: Record<ItemCategory, keyof Equipment> = {
  knife:     'knife_item_id',
  cookware:  'cookware_item_id',
  tool:      'tool_item_id',
  appliance: 'appliance_item_id',
  apron:     'apron_item_id',
  seasonal:  'seasonal_item_id',
}

const SLOT_EMPTY_ICON: Record<ItemCategory, string> = {
  knife:     '🔪',
  cookware:  '🍳',
  tool:      '🥄',
  appliance: '⚙️',
  apron:     '🥼',
  seasonal:  '✨',
}

const SLOT_LABEL: Record<ItemCategory, string> = {
  knife:     'Knife',
  cookware:  'Cookware',
  tool:      'Tool',
  appliance: 'Appliance',
  apron:     'Apron',
  seasonal:  'Seasonal',
}

const TABS: { key: ItemCategory; icon: string }[] = [
  { key: 'knife',     icon: '🔪' },
  { key: 'cookware',  icon: '🍳' },
  { key: 'tool',      icon: '🥄' },
  { key: 'appliance', icon: '⚙️' },
  { key: 'apron',     icon: '🥼' },
  { key: 'seasonal',  icon: '✨' },
]

// Slots flanking the character: left col and right col
const LEFT_SLOTS:  ItemCategory[] = ['knife', 'cookware', 'tool']
const RIGHT_SLOTS: ItemCategory[] = ['appliance', 'apron', 'seasonal']

// ── Equipment slot ────────────────────────────────────────────────────────────
function EquipSlot({
  category,
  item,
  onClick,
}: {
  category: ItemCategory
  item: Item | null | undefined
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'group flex flex-col items-center gap-1.5 w-20',
      )}
    >
      <div className={cn(
        'w-16 h-16 rounded-xl border-2 flex items-center justify-center text-2xl transition-all duration-200',
        item
          ? 'border-quest-gold/60 bg-quest-gold/8 shadow-[0_0_14px_rgba(201,168,76,0.25)] group-hover:shadow-[0_0_20px_rgba(201,168,76,0.4)] group-hover:border-quest-gold/80'
          : 'border-muted/25 bg-raised/40 group-hover:border-muted/50 group-hover:bg-raised/70',
      )}>
        {item?.icon ?? SLOT_EMPTY_ICON[category]}
      </div>
      <span className={cn(
        'font-mono text-[11px] leading-tight text-center max-w-full truncate',
        item ? 'text-ice' : 'text-muted',
      )}>
        {item?.name ?? SLOT_LABEL[category]}
      </span>
    </button>
  )
}

// ── Inventory item tile ───────────────────────────────────────────────────────
function ItemTile({
  item,
  owned,
  equipped,
  unlockHint,
  onEquip,
  onUnequip,
}: {
  item: Item
  owned: boolean
  equipped: boolean
  unlockHint?: string
  onEquip: (item: Item) => void
  onUnequip: (item: Item) => void
}) {
  const [hovered, setHovered] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => { if (owned) equipped ? onUnequip(item) : onEquip(item) }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        disabled={!owned}
        className={cn(
          'w-full aspect-square rounded-lg border-2 flex flex-col items-center justify-center gap-1 p-1.5 transition-all duration-150',
          owned ? 'cursor-pointer' : 'cursor-default',
          equipped
            ? 'border-quest-gold/70 bg-quest-gold/10 shadow-[0_0_10px_rgba(201,168,76,0.3)]'
            : owned
            ? cn('border opacity-90 hover:opacity-100 hover:scale-105', RARITY_COLOR[item.rarity])
            : 'border-muted/20 bg-raised/20 opacity-35',
        )}
      >
        <span className="text-2xl leading-none">{item.icon ?? '?'}</span>
        <span className={cn(
          'font-mono text-[10px] leading-tight text-center line-clamp-1 w-full px-0.5',
          equipped ? 'text-quest-gold' : owned ? 'text-mid' : 'text-muted',
        )}>
          {item.name}
        </span>
        {!owned && (
          <span className="absolute top-1 right-1 text-[10px] leading-none">🔒</span>
        )}
        {equipped && (
          <span className="absolute top-1 right-1 text-[9px] font-mono text-quest-gold bg-quest-gold/20 rounded px-1">✓</span>
        )}
      </button>

      {/* Hover tooltip */}
      {hovered && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-52 bg-deep border border-raised/80 rounded-xl p-3 shadow-2xl pointer-events-none">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xl">{item.icon ?? '?'}</span>
            <div>
              <div className="font-mono text-sm text-ice font-semibold leading-tight">{item.name}</div>
              <div className={cn('font-mono text-xs capitalize', RARITY_COLOR[item.rarity])}>{item.rarity}</div>
            </div>
          </div>
          <p className="font-sans text-xs text-mid leading-relaxed italic mb-1.5">
            {item.unlock_technique}
          </p>
          {!owned && unlockHint && (
            <div className="font-mono text-xs text-muted border-t border-raised/60 pt-1.5">
              🔒 {unlockHint}
            </div>
          )}
          {owned && equipped && (
            <div className="font-mono text-xs text-quest-gold border-t border-raised/60 pt-1.5">
              ✓ Equipped — click to remove
            </div>
          )}
          {owned && !equipped && (
            <div className="font-mono text-xs text-green border-t border-raised/60 pt-1.5">
              Click to equip
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export function CharacterCreatorClient({
  profile,
  items,
  inventoryItemIds,
  equipment: initialEquipment,
  totalXp,
  questStreak,
}: Props) {
  const [activeTab, setActiveTab] = useState<ItemCategory>('knife')
  const [equipment, setEquipment] = useState<Equipment | null>(initialEquipment)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const inventorySet = new Set(inventoryItemIds)
  const level = xpToLevel(totalXp)

  const equip = useCallback((item: Item) => {
    const slotId = SLOT_ID_KEY[item.category]
    setEquipment(prev => ({
      ...(prev ?? { knife_item_id: null, cookware_item_id: null, tool_item_id: null, appliance_item_id: null, apron_item_id: null, seasonal_item_id: null }),
      [slotId]: item.id,
      [item.category]: item,
    }))
    setSaved(false)
  }, [])

  const unequip = useCallback((item: Item) => {
    const slotId = SLOT_ID_KEY[item.category]
    setEquipment(prev => {
      if (!prev) return prev
      return { ...prev, [slotId]: null, [item.category]: null }
    })
    setSaved(false)
  }, [])

  const unequipSlot = useCallback((category: ItemCategory) => {
    const slotId = SLOT_ID_KEY[category]
    setEquipment(prev => {
      if (!prev) return prev
      return { ...prev, [slotId]: null, [category]: null }
    })
    setSaved(false)
  }, [])

  const save = async () => {
    setSaving(true)
    try {
      await fetch('/api/quest/equipment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          knife_item_id:      equipment?.knife_item_id      ?? null,
          cookware_item_id:   equipment?.cookware_item_id   ?? null,
          tool_item_id:       equipment?.tool_item_id       ?? null,
          appliance_item_id:  equipment?.appliance_item_id  ?? null,
          apron_item_id:      equipment?.apron_item_id      ?? null,
          seasonal_item_id:   equipment?.seasonal_item_id   ?? null,
        }),
      })
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  const tabItems = items.filter(i => i.category === activeTab)

  return (
    <div className="min-h-screen bg-bg text-ice">

      {/* ── Page header ──────────────────────────────────────────────────── */}
      <div className="border-b border-raised/60 bg-gradient-to-b from-deep to-bg px-4 py-5">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <p className="font-mono text-xs text-quest-gold tracking-widest uppercase mb-0.5">🍳 Kitchen</p>
            <h1 className="text-2xl font-serif font-bold text-ice">Equipment Rack</h1>
          </div>
          <button
            onClick={save}
            disabled={saving || saved}
            className={cn(
              'px-5 py-2 font-mono text-sm rounded-xl border transition-all',
              saved
                ? 'bg-green/15 border-green/30 text-green cursor-default'
                : 'bg-quest-gold/15 border-quest-gold/40 text-quest-gold hover:bg-quest-gold/25 hover:shadow-[0_0_12px_rgba(201,168,76,0.2)]',
            )}
          >
            {saving ? 'Saving…' : saved ? '✓ Saved' : 'Save Kit'}
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">

        {/* ── Character panel ───────────────────────────────────────────── */}
        <div className="bg-deep border border-raised/60 rounded-2xl overflow-hidden">

          {/* Character + equipment slots */}
          <div className="relative px-4 pt-6 pb-4">
            {/* Subtle radial glow behind character */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-48 rounded-full bg-quest-gold/4 blur-3xl" />
            </div>

            <div className="relative flex items-center justify-center gap-4">

              {/* Left slots */}
              <div className="flex flex-col gap-3 items-end">
                {LEFT_SLOTS.map(cat => (
                  <EquipSlot
                    key={cat}
                    category={cat}
                    item={equipment?.[cat]}
                    onClick={() => equipment?.[cat] ? unequipSlot(cat) : setActiveTab(cat)}
                  />
                ))}
              </div>

              {/* Character canvas */}
              <div className="flex flex-col items-center gap-3 shrink-0">
                <CharacterCanvas
                  size="lg"
                  apronSlug={equipment?.apron_item_id ?? null}
                  knifeSlug={equipment?.knife_item_id ?? null}
                  cookwareSlug={equipment?.cookware_item_id ?? null}
                  toolSlug={equipment?.tool_item_id ?? null}
                  applianceSlug={equipment?.appliance_item_id ?? null}
                  seasonalSlug={equipment?.seasonal_item_id ?? null}
                />
                <div className="text-center">
                  <div className="font-serif text-base font-bold text-ice">
                    {profile.display_name || profile.username || 'Chef'}
                  </div>
                  <div className="font-mono text-xs text-quest-gold">
                    Level {level}
                  </div>
                </div>
              </div>

              {/* Right slots */}
              <div className="flex flex-col gap-3 items-start">
                {RIGHT_SLOTS.map(cat => (
                  <EquipSlot
                    key={cat}
                    category={cat}
                    item={equipment?.[cat]}
                    onClick={() => equipment?.[cat] ? unequipSlot(cat) : setActiveTab(cat)}
                  />
                ))}
              </div>

            </div>
          </div>

          {/* Stats strip */}
          <div className="border-t border-raised/60 grid grid-cols-4 divide-x divide-raised/60">
            {[
              { label: 'Level',  value: level,                         color: 'text-quest-gold' },
              { label: 'XP',     value: totalXp.toLocaleString(),      color: 'text-ice' },
              { label: 'Streak', value: `${questStreak}d`,             color: 'text-amber' },
              { label: 'Items',  value: `${inventoryItemIds.length}/${items.length}`, color: 'text-sky' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex flex-col items-center py-3 gap-0.5">
                <span className={cn('font-mono text-base font-bold', color)}>{value}</span>
                <span className="font-mono text-xs text-muted uppercase tracking-wider">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Inventory panel ───────────────────────────────────────────── */}
        <div className="bg-deep border border-raised/60 rounded-2xl overflow-hidden">

          {/* Tab bar */}
          <div className="flex border-b border-raised/60">
            {TABS.map(tab => {
              const owned = items.filter(i => i.category === tab.key && inventorySet.has(i.id)).length
              const total = items.filter(i => i.category === tab.key).length
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'flex-1 flex flex-col items-center py-3 gap-0.5 border-b-2 transition-colors',
                    activeTab === tab.key
                      ? 'border-quest-gold text-quest-gold bg-quest-gold/5'
                      : 'border-transparent text-muted hover:text-mid hover:bg-raised/30',
                  )}
                >
                  <span className="text-lg leading-none">{tab.icon}</span>
                  <span className="font-mono text-[10px]">{owned}/{total}</span>
                </button>
              )
            })}
          </div>

          {/* Item grid */}
          <div className="p-4">
            {tabItems.length === 0 ? (
              <p className="text-center font-mono text-sm text-muted py-8">No items in this category yet.</p>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                {tabItems.map(item => {
                  const owned = inventorySet.has(item.id)
                  const slotKey = SLOT_ID_KEY[activeTab]
                  const equipped = equipment?.[slotKey] === item.id

                  let unlockHint: string | undefined
                  if (!owned) {
                    const lvl = xpToLevel(totalXp)
                    if (item.unlock_xp_level !== null) {
                      const needed = item.unlock_xp_level - lvl
                      unlockHint = needed > 0 ? `Level ${item.unlock_xp_level}` : `Level ${item.unlock_xp_level}`
                    } else if (item.unlock_quest_streak !== null) {
                      unlockHint = `${item.unlock_quest_streak}-day streak`
                    }
                  }

                  return (
                    <ItemTile
                      key={item.id}
                      item={item}
                      owned={owned}
                      equipped={equipped}
                      unlockHint={unlockHint}
                      onEquip={equip}
                      onUnequip={unequip}
                    />
                  )
                })}
              </div>
            )}
          </div>

          {/* Technique hint for equipped item */}
          {(() => {
            const item = equipment?.[activeTab]
            if (!item || typeof item !== 'object' || !('unlock_technique' in item)) return null
            return (
              <div className="border-t border-raised/60 px-4 py-3 flex items-start gap-2">
                <span className="text-base shrink-0">{(item as Item).icon ?? '?'}</span>
                <div>
                  <span className="font-mono text-xs text-quest-gold">{(item as Item).name} — </span>
                  <span className="font-sans text-xs text-mid italic">{(item as Item).unlock_technique}</span>
                </div>
              </div>
            )
          })()}
        </div>

        {/* How it works */}
        <p className="text-center font-sans text-xs text-muted px-4">
          Earn XP by completing daily quests to unlock items. Click a slot to unequip. Click any owned item to equip it.
        </p>

      </div>
    </div>
  )
}
