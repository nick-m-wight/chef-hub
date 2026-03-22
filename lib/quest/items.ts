// Quest item types and CSS value constants.
// ALL css_value strings that can be stored in DB must be listed in CSS_VALUES
// so Tailwind JIT includes them in the build output.

export type ItemCategory = 'knife' | 'cookware' | 'tool' | 'appliance' | 'apron' | 'seasonal'
export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'legendary'

export interface Item {
  id: string
  slug: string
  name: string
  description: string
  category: ItemCategory
  rarity: ItemRarity
  unlock_technique: string
  unlock_xp_level: number | null
  unlock_quest_streak: number | null
  css_value: string
  icon: string | null
  sort_order: number
}

export interface InventoryItem {
  item_id: string
  unlocked_at: string
  item: Item
}

export interface Equipment {
  knife_item_id:      string | null
  cookware_item_id:   string | null
  tool_item_id:       string | null
  appliance_item_id:  string | null
  apron_item_id:      string | null
  seasonal_item_id:   string | null
  knife?:     Item | null
  cookware?:  Item | null
  tool?:      Item | null
  appliance?: Item | null
  apron?:     Item | null
  seasonal?:  Item | null
}

export const CATEGORY_COLOR: Record<ItemCategory, string> = {
  knife:     'text-red',
  cookware:  'text-amber',
  tool:      'text-green',
  appliance: 'text-sky',
  apron:     'text-sky',
  seasonal:  'text-gold',
}

export const CATEGORY_LABEL: Record<ItemCategory, string> = {
  knife:     'Knife',
  cookware:  'Cookware',
  tool:      'Tool',
  appliance: 'Appliance',
  apron:     'Apron',
  seasonal:  'Seasonal',
}

export const RARITY_COLOR: Record<ItemRarity, string> = {
  common:    'text-mid border-muted/40',
  uncommon:  'text-sky border-sky/40',
  rare:      'text-gold border-gold/40',
  legendary: 'text-amber border-amber/50',
}

export const RARITY_BG: Record<ItemRarity, string> = {
  common:    'bg-raised/60',
  uncommon:  'bg-sky/10',
  rare:      'bg-gold/10',
  legendary: 'bg-amber/10',
}

// All css_value strings that exist in DB items.
// This list must stay in sync with the seed data so Tailwind JIT includes them.
export const CSS_VALUES = [
  // Knife
  'bg-red/10 border-red/25 text-red',
  'bg-red/15 border-red/35 text-red',
  'bg-red/20 border-red/40 text-red',
  // Cookware
  'bg-amber/10 border-amber/25 text-amber',
  'bg-amber/15 border-amber/35 text-amber',
  'bg-amber/20 border-amber/40 text-amber',
  // Tool
  'bg-green/10 border-green/25 text-green',
  'bg-green/15 border-green/35 text-green',
  'bg-green/20 border-green/40 text-green',
  // Appliance
  'bg-sky/10 border-sky/25 text-sky',
  'bg-sky/15 border-sky/35 text-sky',
  'bg-sky/20 border-sky/40 text-sky',
  // Legendary (shared)
  'bg-gold/10 border-gold/30 text-gold',
  // Apron
  'bg-sky/10 border-sky/25 text-sky',
  'bg-sky/15 border-sky/35 text-sky',
  'bg-sky/20 border-sky/40 text-sky',
  // Seasonal
  'bg-gold/15 border-gold/35 text-gold',
] as const
