// ApplianceInHand — character holds or gestures at a small appliance.
// Grip anchor: ~(112, 90)

import type { ApplianceVariant } from '../layers.config'

export function ApplianceInHand({ variant = 'pitcher' }: { variant?: ApplianceVariant }) {
  if (variant === 'pitcher') return <BlenderPitcher />
  if (variant === 'bowl')    return <ProcessorBowl />
  if (variant === 'probe')   return <SousVideProbe />
  return <BlenderPitcher />
}

function BlenderPitcher() {
  return (
    <g>
      {/* Blender pitcher held at side */}
      {/* Base / motor suggestion */}
      <rect x="120" y="94" width="28" height="8"  rx="3" fill="#2A2A32" />
      {/* Pitcher body (tapers upward) */}
      <path d="M122,94 L120,68 L148,68 L146,94 Z" fill="#D8E8F8" />
      <path d="M122,94 L120,68 L148,68 L146,94 Z" fill="none" stroke="#B8C8D8" strokeWidth="1" />
      {/* Content (green smoothie) */}
      <path d="M123,90 L121,72 L147,72 L145,90 Z" fill="rgba(60,180,80,0.4)" />
      {/* Lid */}
      <rect x="119" y="65" width="30" height="5" rx="2.5" fill="#C0D0E0" />
      {/* Lid knob */}
      <ellipse cx="134" cy="63.5" rx="4" ry="2" fill="#B0C0D0" />
      {/* Pitcher spout */}
      <path d="M120,75 Q112,74 112,78 Q112,82 120,80" fill="#C8D8E8" stroke="#B0C0D0" strokeWidth="0.8" />
      {/* Handle */}
      <path d="M146,74 Q154,74 154,80 Q154,86 146,86" fill="none" stroke="#B8C8D8" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

function ProcessorBowl() {
  return (
    <g>
      {/* Food processor bowl */}
      {/* Base */}
      <rect x="118" y="92" width="30" height="8" rx="3" fill="#3A3A42" />
      {/* Bowl body */}
      <path d="M120,92 L118,70 L148,70 L146,92 Z" fill="#E8E8F0" />
      <path d="M120,92 L118,70 L148,70 L146,92 Z" fill="none" stroke="#C8C8D0" strokeWidth="1" />
      {/* Lid */}
      <rect x="117" y="67" width="32" height="5" rx="2.5" fill="#D0D0D8" />
      {/* Feed tube on lid */}
      <rect x="128" y="62" width="10" height="7" rx="3" fill="#C0C0C8" />
      {/* Content (chopped veggies) */}
      <path d="M121,88 L119,74 L147,74 L145,88 Z" fill="rgba(100,180,80,0.35)" />
      {/* Handle on side */}
      <path d="M146,76 Q154,76 154,82 Q154,88 146,88" fill="none" stroke="#C0C0C8" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

function SousVideProbe() {
  return (
    // Immersion circulator — cylindrical, held like a tool
    <g transform="rotate(-15 112 90)">
      {/* Probe shaft */}
      <rect x="100" y="86" width="40" height="8" rx="4" fill="#B8B8C0" />
      <rect x="100" y="86" width="40" height="8" rx="4" fill="none" stroke="#9898A0" strokeWidth="0.8" />
      {/* Control unit (upper portion, wider) */}
      <rect x="96" y="83" width="16" height="14" rx="5" fill="#3A3A44" />
      <rect x="96" y="83" width="16" height="14" rx="5" fill="none" stroke="#4A4A54" strokeWidth="0.8" />
      {/* Display dot */}
      <circle cx="104" cy="90" r="3" fill="#00CCFF" opacity="0.8" />
      {/* Temperature display */}
      <rect x="98" y="85" width="12" height="5" rx="1" fill="#1A2030" />
      <text x="99" y="89" fontSize="3" fill="#00EE88" fontFamily="monospace">63.0</text>
      {/* Water circulation rings */}
      <path d="M138,82 Q144,82 144,88" stroke="#9898A0" strokeWidth="1" fill="none" strokeDasharray="2,1" />
      <path d="M138,94 Q144,94 144,88" stroke="#9898A0" strokeWidth="1" fill="none" strokeDasharray="2,1" />
    </g>
  )
}
