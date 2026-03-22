// KnifeInHand — chef's knife held in right hand.
// Grip point anchor: ~(112, 90)
// rotate(-35, 112, 90) tilts blade upper-right, handle lower-left.

import type { KnifeVariant } from '../layers.config'

const VARIANT_CONFIG: Record<KnifeVariant, { bladeLen: number; bladeH: number; handleColor: string }> = {
  small:    { bladeLen: 26, bladeH: 6,  handleColor: '#5C3D28' },  // paring
  standard: { bladeLen: 36, bladeH: 8,  handleColor: '#3D2314' },  // chef's / santoku
  large:    { bladeLen: 44, bladeH: 9,  handleColor: '#1A0E08' },  // gyuto
  thin:     { bladeLen: 32, bladeH: 5,  handleColor: '#4A2E1A' },  // boning
}

export function KnifeInHand({ variant = 'standard' }: { variant?: KnifeVariant }) {
  const { bladeLen, bladeH, handleColor } = VARIANT_CONFIG[variant]

  return (
    // Rotate group around grip point so blade points upper-right
    <g transform="rotate(-35 112 90)">
      {/* Handle (extends left of grip) */}
      <rect x="96" y="87" width="16" height="6" rx="3" fill={handleColor} />
      {/* Handle rivets */}
      <circle cx="100" cy="90" r="1"   fill="rgba(255,255,255,0.2)" />
      <circle cx="105" cy="90" r="1"   fill="rgba(255,255,255,0.2)" />
      <circle cx="110" cy="90" r="1"   fill="rgba(255,255,255,0.2)" />

      {/* Bolster / guard */}
      <rect x="111" y="85" width="4" height="10" rx="1.5" fill="#7A8490" />
      <rect x="111" y="85" width="4" height="10" rx="1.5" fill="none" stroke="#5A6470" strokeWidth="0.5" />

      {/* Blade body */}
      <path
        d={`M115,87 L${115 + bladeLen},${87 - bladeH} L${115 + bladeLen + 3},${85 - bladeH} L115,89 Z`}
        fill="#B8C8D8"
      />
      {/* Blade fuller (groove) */}
      <line
        x1="117" y1="88"
        x2={114 + bladeLen} y2={88 - bladeH + 2}
        stroke="rgba(255,255,255,0.3)" strokeWidth="1"
      />
      {/* Edge highlight */}
      <line
        x1="115" y1="89"
        x2={115 + bladeLen} y2={89 - bladeH}
        stroke="rgba(255,255,255,0.5)" strokeWidth="0.7"
      />
      {/* Spine shadow */}
      <path
        d={`M115,87 L${115 + bladeLen + 3},${85 - bladeH}`}
        stroke="#8A9AAA" strokeWidth="0.6"
      />
    </g>
  )
}
