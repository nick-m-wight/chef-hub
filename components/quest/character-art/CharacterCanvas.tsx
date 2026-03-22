'use client'

// ============================================================
// CharacterCanvas — SVG compositor for the chibi character.
// Stacks art layers in z-order:
//   1. Body (base)
//   2. Apron (over clothing)
//   3. Tool in hand (knife / cookware / tool / appliance priority)
//   4. Seasonal overlay (aura / effect — additive, not replacing tool)
//
// All child components share viewBox "0 0 160 180".
// To swap the art style entirely: replace base/Body.tsx.
// To add a new item type: add to layers.config.ts + create component.
// ============================================================

import { cn } from '@/lib/utils'
import { Body } from './base/Body'
import { ApronBasic } from './aprons/ApronBasic'
import { ApronChef } from './aprons/ApronChef'
import { ApronMaster } from './aprons/ApronMaster'
import { KnifeInHand } from './tools/KnifeInHand'
import { CookwareInHand } from './tools/CookwareInHand'
import { ToolInHand } from './tools/ToolInHand'
import { ApplianceInHand } from './tools/ApplianceInHand'
import { FairyWhisk } from './seasonal/spring-2026/FairyWhisk'
import { BloomLadle } from './seasonal/spring-2026/BloomLadle'
import { EmberTongs } from './seasonal/summer-2026/EmberTongs'
import { SolarMortar } from './seasonal/summer-2026/SolarMortar'
import { HarvestCleaver } from './seasonal/fall-2026/HarvestCleaver'
import { AncestorSpoon } from './seasonal/fall-2026/AncestorSpoon'
import { FrostPin } from './seasonal/winter-2026/FrostPin'
import { CrystalTherm } from './seasonal/winter-2026/CrystalTherm'
import {
  TOOL_LAYER_MAP,
  APRON_LAYER_MAP,
  SEASONAL_LAYER_MAP,
  type KnifeVariant,
  type CookwareVariant,
  type ToolVariant,
  type ApplianceVariant,
} from './layers.config'

interface CharacterCanvasProps {
  // Equipment slugs — pass what's currently equipped
  apronSlug?:    string | null
  knifeSlug?:    string | null
  cookwareSlug?: string | null
  toolSlug?:     string | null
  applianceSlug?: string | null
  seasonalSlug?: string | null
  // Appearance — future customization; defaults cover most users
  skinTone?:    string
  hairColor?:   string
  eyeColor?:    string
  // Display size
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

// Pick which tool to display in hand (knife beats cookware beats tool beats appliance)
function resolveToolSlug(
  knifeSlug?: string | null,
  cookwareSlug?: string | null,
  toolSlug?: string | null,
  applianceSlug?: string | null,
): string | null {
  return knifeSlug ?? cookwareSlug ?? toolSlug ?? applianceSlug ?? null
}

const SIZE_CLASS = {
  sm: 'w-20 h-[90px]',
  md: 'w-40 h-[180px]',
  lg: 'w-60 h-[270px]',
}

export function CharacterCanvas({
  apronSlug,
  knifeSlug,
  cookwareSlug,
  toolSlug,
  applianceSlug,
  seasonalSlug,
  skinTone,
  hairColor,
  eyeColor,
  size = 'md',
  className,
}: CharacterCanvasProps) {
  const activeToolSlug = resolveToolSlug(knifeSlug, cookwareSlug, toolSlug, applianceSlug)
  const toolLayer      = activeToolSlug ? TOOL_LAYER_MAP[activeToolSlug] : null
  const apronVariant   = apronSlug ? APRON_LAYER_MAP[apronSlug] : null
  const seasonalKey    = seasonalSlug ? SEASONAL_LAYER_MAP[seasonalSlug] : null

  return (
    <svg
      viewBox="0 0 160 180"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(SIZE_CLASS[size], className)}
      aria-label="Character preview"
    >
      {/* Layer 1 — Base body */}
      <Body skinTone={skinTone} hairColor={hairColor} eyeColor={eyeColor} />

      {/* Layer 2 — Apron */}
      {apronVariant === 'basic'  && <ApronBasic />}
      {apronVariant === 'chef'   && <ApronChef />}
      {apronVariant === 'master' && <ApronMaster />}

      {/* Layer 3 — Tool in hand */}
      {toolLayer?.component === 'knife'     && <KnifeInHand     variant={toolLayer.variant as KnifeVariant} />}
      {toolLayer?.component === 'cookware'  && <CookwareInHand  variant={toolLayer.variant as CookwareVariant} />}
      {toolLayer?.component === 'tool'      && <ToolInHand      variant={toolLayer.variant as ToolVariant} />}
      {toolLayer?.component === 'appliance' && <ApplianceInHand variant={toolLayer.variant as ApplianceVariant} />}

      {/* Layer 4 — Seasonal overlay (additive — shows alongside tool) */}
      {seasonalKey === 'spring-2026-fairy-whisk'   && <FairyWhisk />}
      {seasonalKey === 'spring-2026-bloom-ladle'   && <BloomLadle />}
      {seasonalKey === 'summer-2026-ember-tongs'   && <EmberTongs />}
      {seasonalKey === 'summer-2026-solar-mortar'  && <SolarMortar />}
      {seasonalKey === 'fall-2026-harvest-cleaver' && <HarvestCleaver />}
      {seasonalKey === 'fall-2026-ancestor-spoon'  && <AncestorSpoon />}
      {seasonalKey === 'winter-2026-frost-pin'     && <FrostPin />}
      {seasonalKey === 'winter-2026-crystal-therm' && <CrystalTherm />}
    </svg>
  )
}
