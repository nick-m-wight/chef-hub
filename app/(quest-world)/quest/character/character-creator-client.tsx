'use client'

import { useState, useCallback } from 'react'
import { CharacterPreview } from '@/components/quest/character-preview'
import { ItemGrid } from '@/components/quest/item-grid'
import { cn } from '@/lib/utils'
import type { Item, Equipment, ItemCategory } from '@/lib/quest/items'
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

const TABS: { key: ItemCategory; label: string; icon: string }[] = [
  { key: 'knife',     label: 'Knives',     icon: '🔪' },
  { key: 'cookware',  label: 'Cookware',   icon: '🍳' },
  { key: 'tool',      label: 'Tools',      icon: '🥄' },
  { key: 'appliance', label: 'Appliances', icon: '⚙️' },
  { key: 'apron',     label: 'Aprons',     icon: '🥼' },
  { key: 'seasonal',  label: 'Seasonal',   icon: '✨' },
]

const SLOT_ID_KEY: Record<ItemCategory, keyof Equipment> = {
  knife:     'knife_item_id',
  cookware:  'cookware_item_id',
  tool:      'tool_item_id',
  appliance: 'appliance_item_id',
  apron:     'apron_item_id',
  seasonal:  'seasonal_item_id',
}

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

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <div className="border-b border-quest-gold/15 bg-gradient-to-b from-deep to-bg">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <p className="font-mono text-sm text-quest-gold tracking-widest uppercase mb-2">🍳 Your Kitchen</p>
          <h1 className="text-4xl font-serif font-bold text-ice mb-1">Equipment Rack</h1>
          <p className="text-mid font-sans text-base max-w-lg">
            Every tool you earn unlocks a new technique. Basic equipment gets you cooking.
            Rare equipment unlocks the kind of dish that changes someone&apos;s dinner forever.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex flex-col lg:flex-row gap-10">

          {/* Left — kitchen rack preview */}
          <div className="lg:w-60 shrink-0">
            <div className="sticky top-6">
              <CharacterPreview
                profile={profile}
                equipment={equipment}
                totalXp={totalXp}
              />

              <button
                onClick={save}
                disabled={saving || saved}
                className={cn(
                  'mt-4 w-full font-mono text-sm py-2.5 rounded-xl border transition-colors',
                  saved
                    ? 'bg-green/15 border-green/30 text-green cursor-default'
                    : 'bg-quest-gold/15 border-quest-gold/35 text-quest-gold hover:bg-quest-gold/25'
                )}
              >
                {saving ? 'Saving…' : saved ? '✓ Kit saved' : 'Save Kit'}
              </button>

              {/* Stats */}
              <div className="mt-4 space-y-1.5">
                <div className="flex justify-between font-mono text-sm">
                  <span className="text-muted">Level</span>
                  <span className="text-quest-gold font-semibold">{level}</span>
                </div>
                <div className="flex justify-between font-mono text-sm">
                  <span className="text-muted">Total XP</span>
                  <span className="text-ice">{totalXp.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-mono text-sm">
                  <span className="text-muted">Quest streak</span>
                  <span className="text-amber">{questStreak} day{questStreak !== 1 ? 's' : ''}</span>
                </div>
                <div className="flex justify-between font-mono text-sm">
                  <span className="text-muted">Items owned</span>
                  <span className="text-sky">{inventoryItemIds.length} / {items.length}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right — tabs + item grid */}
          <div className="flex-1 min-w-0">
            {/* Tabs */}
            <div className="flex gap-2 mb-6 flex-wrap">
              {TABS.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'flex items-center gap-1.5 px-4 py-2 rounded-lg font-mono text-sm border transition-colors',
                    activeTab === tab.key
                      ? 'bg-quest-gold/15 border-quest-gold/40 text-quest-gold'
                      : 'bg-panel border-raised text-mid hover:text-ice hover:border-raised/80'
                  )}
                >
                  <span>{tab.icon}</span>
                  {tab.label}
                  <span className="ml-1 text-sm opacity-60">
                    {items.filter(i => i.category === tab.key && inventorySet.has(i.id)).length}/
                    {items.filter(i => i.category === tab.key).length}
                  </span>
                </button>
              ))}
            </div>

            {/* Progression note */}
            <div className="mb-4 px-4 py-3 rounded-lg bg-raised/40 border border-raised/60">
              <p className="font-sans text-sm text-mid">
                <span className="text-quest-gold font-semibold">How it works:</span> Earn XP by completing daily quests.
                When you hit a new level or streak milestone, the item unlocks automatically.
                Click any item you own to equip or unequip it.
              </p>
            </div>

            <ItemGrid
              items={items}
              inventoryIds={inventorySet}
              equipment={equipment}
              totalXp={totalXp}
              questStreak={questStreak}
              category={activeTab}
              onEquip={equip}
              onUnequip={unequip}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
