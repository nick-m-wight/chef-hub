// CookwareInHand — pan / wok / pot held in right hand.
// Handle at grip point ~(112, 90), cookware body extends right.

import type { CookwareVariant } from '../layers.config'

export function CookwareInHand({ variant = 'pan' }: { variant?: CookwareVariant }) {
  return (
    <g>
      {/* Handle (all variants share similar handle) */}
      <rect x="92" y="87" width="22" height="7" rx="3.5" fill="#2A1A0A" />
      <rect x="92" y="87" width="22" height="7" rx="3.5" fill="none" stroke="#1A0E06" strokeWidth="0.5" />
      {/* Handle rivets */}
      <circle cx="97"  cy="90.5" r="1.2" fill="rgba(255,255,255,0.15)" />
      <circle cx="103" cy="90.5" r="1.2" fill="rgba(255,255,255,0.15)" />
      <circle cx="109" cy="90.5" r="1.2" fill="rgba(255,255,255,0.15)" />

      {variant === 'pan' && <PanBody />}
      {variant === 'heavy-pan' && <HeavyPanBody />}
      {variant === 'wok' && <WokBody />}
      {variant === 'pot' && <PotBody />}
    </g>
  )
}

function PanBody() {
  return (
    <g>
      {/* Nonstick / sauteuse — flat pan */}
      {/* Pan base */}
      <ellipse cx="132" cy="92" rx="16" ry="10" fill="#6A6A72" />
      {/* Pan lip */}
      <ellipse cx="132" cy="92" rx="16" ry="10" fill="none" stroke="#888894" strokeWidth="2" />
      {/* Pan inner */}
      <ellipse cx="132" cy="92" rx="12" ry="7.5" fill="#545460" />
      {/* Non-stick sheen */}
      <ellipse cx="132" cy="90" rx="7" ry="3.5" fill="rgba(255,255,255,0.06)" />
      {/* Handle-pan junction ring */}
      <circle cx="114" cy="90.5" r="4" fill="#444450" />
    </g>
  )
}

function HeavyPanBody() {
  return (
    <g>
      {/* Cast iron — heavier, darker */}
      <ellipse cx="133" cy="92" rx="17" ry="11" fill="#2A2A2E" />
      <ellipse cx="133" cy="92" rx="17" ry="11" fill="none" stroke="#3A3A40" strokeWidth="2.5" />
      <ellipse cx="133" cy="92" rx="13" ry="8.5" fill="#222226" />
      {/* Cast iron texture dots */}
      <circle cx="130" cy="91" r="0.8" fill="#333337" />
      <circle cx="135" cy="93" r="0.8" fill="#333337" />
      <circle cx="128" cy="94" r="0.8" fill="#333337" />
      <circle cx="136" cy="90" r="0.8" fill="#333337" />
      {/* Rim highlight */}
      <path d="M117,86 Q133,82 149,86" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" fill="none" />
      {/* Helper handle (opposite side) */}
      <rect x="149" y="90" width="8" height="4" rx="2" fill="#2A2A2E" />
    </g>
  )
}

function WokBody() {
  return (
    <g>
      {/* Carbon steel wok — curved, darker than pan */}
      {/* Wok outer shape (asymmetric — curved up on far side) */}
      <path d="M114,91 Q120,96 133,98 Q146,96 154,88 Q150,82 133,84 Q120,85 114,91Z"
        fill="#3A3A3E" />
      <path d="M114,91 Q120,96 133,98 Q146,96 154,88 Q150,82 133,84 Q120,85 114,91Z"
        fill="none" stroke="#4A4A50" strokeWidth="1.5" />
      {/* Wok inner bowl */}
      <path d="M117,91 Q122,94 133,96 Q144,94 151,88 Q147,84 133,86 Q120,87 117,91Z"
        fill="#2A2A2E" />
      {/* Wok patina sheen */}
      <path d="M120,88 Q130,86 140,87" stroke="rgba(255,200,100,0.15)" strokeWidth="1.5" fill="none" />
      {/* Seasoning dark spots */}
      <circle cx="128" cy="92" r="1" fill="#222225" />
      <circle cx="138" cy="91" r="1" fill="#222225" />
    </g>
  )
}

function PotBody() {
  return (
    <g>
      {/* Dutch oven / stockpot — round and deep */}
      {/* Pot body */}
      <rect x="116" y="80" width="30" height="24" rx="6" fill="#B84040" />
      <rect x="116" y="80" width="30" height="24" rx="6" fill="none" stroke="#903030" strokeWidth="1.5" />
      {/* Enamel highlight on rim */}
      <path d="M118,81 Q131,79 144,81" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" fill="none" />
      {/* Lid */}
      <rect x="116" y="79" width="30" height="6" rx="3" fill="#C85050" />
      <rect x="116" y="79" width="30" height="6" rx="3" fill="none" stroke="#A04040" strokeWidth="1" />
      {/* Lid knob */}
      <ellipse cx="131" cy="77" rx="5" ry="2.5" fill="#903030" />
      <ellipse cx="131" cy="76" rx="3" ry="1.5" fill="#B04040" />
      {/* Handle loop on far side */}
      <path d="M144,86 Q150,84 150,90 Q150,96 144,94" fill="none" stroke="#903030" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}
