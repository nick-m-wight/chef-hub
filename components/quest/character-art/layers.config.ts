// ============================================================
// Character art layer configuration
// Maps item slugs → which art component + variant to render.
// To add a new item: add a slug entry here and a matching
// art component in the appropriate subfolder.
// SVG coordinate system: viewBox "0 0 160 180"
// Character center: x=70  Right hand grip point: ~(112, 90)
// ============================================================

export type KnifeVariant     = 'small' | 'standard' | 'large' | 'thin'
export type CookwareVariant  = 'pan' | 'heavy-pan' | 'wok' | 'pot'
export type ToolVariant      = 'spoon' | 'probe' | 'pestle'
export type ApplianceVariant = 'pitcher' | 'bowl' | 'probe'
export type ApronVariant     = 'basic' | 'chef' | 'master'

export type ToolComponentKey = 'knife' | 'cookware' | 'tool' | 'appliance'

export interface ToolLayer {
  component: ToolComponentKey
  variant: KnifeVariant | CookwareVariant | ToolVariant | ApplianceVariant
}

// Maps any kitchen item slug → tool-in-hand art + variant.
// All knives render KnifeInHand, all cookware render CookwareInHand, etc.
// Changing a slug entry here swaps the in-hand art without touching the compositor.
export const TOOL_LAYER_MAP: Record<string, ToolLayer> = {
  // Knives
  'knife-paring':   { component: 'knife', variant: 'small' },
  'knife-chefs':    { component: 'knife', variant: 'standard' },
  'knife-santoku':  { component: 'knife', variant: 'standard' },
  'knife-boning':   { component: 'knife', variant: 'thin' },
  'knife-gyuto':    { component: 'knife', variant: 'large' },
  // Cookware
  'cookware-nonstick':    { component: 'cookware', variant: 'pan' },
  'cookware-cast-iron':   { component: 'cookware', variant: 'heavy-pan' },
  'cookware-wok':         { component: 'cookware', variant: 'wok' },
  'cookware-sauteuse':    { component: 'cookware', variant: 'pan' },
  'cookware-dutch-oven':  { component: 'cookware', variant: 'pot' },
  // Tools
  'tool-wooden-spoon': { component: 'tool', variant: 'spoon' },
  'tool-scale':        { component: 'tool', variant: 'probe' },
  'tool-thermometer':  { component: 'tool', variant: 'probe' },
  'tool-mortar':       { component: 'tool', variant: 'pestle' },
  'tool-mandoline':    { component: 'tool', variant: 'probe' },
  // Appliances
  'appliance-blender':         { component: 'appliance', variant: 'pitcher' },
  'appliance-food-processor':  { component: 'appliance', variant: 'bowl' },
  'appliance-stand-mixer':     { component: 'appliance', variant: 'bowl' },
  'appliance-sous-vide':       { component: 'appliance', variant: 'probe' },
  'appliance-blast-chiller':   { component: 'appliance', variant: 'probe' },
}

// Maps apron slug → apron variant key
export const APRON_LAYER_MAP: Record<string, ApronVariant> = {
  'apron-basic':   'basic',
  'apron-chef':    'chef',
  'apron-master':  'master',
}

// Maps seasonal slug → display key (matches folder/file structure)
// To add a new season: add entries here + create matching component
export const SEASONAL_LAYER_MAP: Record<string, string> = {
  'seasonal-spring-2026-fairy-whisk':    'spring-2026-fairy-whisk',
  'seasonal-spring-2026-bloom-ladle':    'spring-2026-bloom-ladle',
  'seasonal-summer-2026-ember-tongs':    'summer-2026-ember-tongs',
  'seasonal-summer-2026-solar-mortar':   'summer-2026-solar-mortar',
  'seasonal-fall-2026-harvest-cleaver':  'fall-2026-harvest-cleaver',
  'seasonal-fall-2026-ancestor-spoon':   'fall-2026-ancestor-spoon',
  'seasonal-winter-2026-frost-pin':      'winter-2026-frost-pin',
  'seasonal-winter-2026-crystal-therm':  'winter-2026-crystal-therm',
}

// Priority order for which equipped item to display in hand.
// Highest priority wins when multiple slots are filled.
export const TOOL_DISPLAY_PRIORITY: ToolComponentKey[] = [
  'knife', 'cookware', 'tool', 'appliance',
]
