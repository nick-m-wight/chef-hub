// ToolInHand — wooden spoon, thermometer probe, mortar pestle.
// Grip anchor: ~(112, 90), item extends upper-right.

import type { ToolVariant } from '../layers.config'

export function ToolInHand({ variant = 'spoon' }: { variant?: ToolVariant }) {
  if (variant === 'spoon')  return <SpoonInHand />
  if (variant === 'probe')  return <ProbeInHand />
  if (variant === 'pestle') return <PestleInHand />
  return <SpoonInHand />
}

function SpoonInHand() {
  return (
    // Angle the spoon upward at ~-30°
    <g transform="rotate(-30 112 90)">
      {/* Handle (wood grain brown) */}
      <rect x="96" y="87" width="28" height="6" rx="3" fill="#8B5E3C" />
      {/* Wood grain lines */}
      <line x1="98"  y1="88.5" x2="122" y2="88.5" stroke="#7A4E2C" strokeWidth="0.7" strokeDasharray="3,2" />
      <line x1="98"  y1="91"   x2="120" y2="91"   stroke="#9A6E4C" strokeWidth="0.5" strokeDasharray="4,3" />
      {/* Handle-to-bowl neck */}
      <rect x="123" y="87.5" width="5" height="5" rx="2.5" fill="#7A4E2C" />
      {/* Spoon bowl */}
      <ellipse cx="132" cy="90" rx="8" ry="5.5" fill="#9A6840" />
      <ellipse cx="132" cy="90" rx="8" ry="5.5" fill="none" stroke="#7A4E2C" strokeWidth="1" />
      {/* Bowl inner concave */}
      <ellipse cx="132" cy="90" rx="5.5" ry="3.5" fill="#8B5E38" />
      {/* Bowl highlight */}
      <ellipse cx="131" cy="89" rx="3" ry="1.5" fill="rgba(255,255,255,0.12)" />
    </g>
  )
}

function ProbeInHand() {
  return (
    // Thermometer probe — thin, angled sharply upward
    <g transform="rotate(-45 112 90)">
      {/* Body / casing */}
      <rect x="96" y="87.5" width="20" height="5" rx="2.5" fill="#D4D4D8" />
      <rect x="96" y="87.5" width="20" height="5" rx="2.5" fill="none" stroke="#AAAAB0" strokeWidth="0.5" />
      {/* Display face */}
      <rect x="98" y="88" width="10" height="4" rx="1" fill="#1A3A1A" />
      {/* Tiny readout dots */}
      <text x="99" y="91" fontSize="2.5" fill="#44EE44" fontFamily="monospace">165°</text>
      {/* Probe shaft */}
      <rect x="114" y="88.5" width="32" height="3" rx="1.5" fill="#909098" />
      {/* Probe tip */}
      <path d="M144,88.5 L150,90 L144,91.5Z" fill="#707078" />
      {/* Probe shine */}
      <line x1="116" y1="89" x2="142" y2="89" stroke="rgba(255,255,255,0.3)" strokeWidth="0.7" />
    </g>
  )
}

function PestleInHand() {
  return (
    // Mortar pestle held upright
    <g transform="rotate(-20 112 90)">
      {/* Pestle handle (marble / stone) */}
      <rect x="96" y="87" width="18" height="6" rx="3" fill="#C8C0B8" />
      <line x1="98" y1="89" x2="112" y2="89" stroke="rgba(255,255,255,0.2)" strokeWidth="0.7" />
      <line x1="98" y1="91" x2="112" y2="91" stroke="rgba(0,0,0,0.1)" strokeWidth="0.5" />
      {/* Pestle neck */}
      <rect x="113" y="88" width="5" height="4" rx="2" fill="#B0A898" />
      {/* Pestle head (bulbous grinding end) */}
      <ellipse cx="124" cy="90" rx="9" ry="7" fill="#C8C0B8" />
      <ellipse cx="124" cy="90" rx="9" ry="7" fill="none" stroke="#A8A098" strokeWidth="1" />
      {/* Stone texture dots */}
      <circle cx="122" cy="89" r="0.8" fill="#B0A898" />
      <circle cx="126" cy="91" r="0.8" fill="#B0A898" />
      <circle cx="120" cy="92" r="0.8" fill="#B0A898" />
      {/* Grinding surface highlight */}
      <ellipse cx="122" cy="88" rx="5" ry="3" fill="rgba(255,255,255,0.15)" />
    </g>
  )
}
