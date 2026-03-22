// CrystalTherm — Winter 2026 seasonal (Legendary).
// Crystal thermometer that reads temps before contact. Purple-blue mystic glow.

export function CrystalTherm() {
  return (
    <g>
      {/* Mystic purple-blue aura */}
      <circle cx="70" cy="40" r="36" fill="none" stroke="#8B60D0" strokeWidth="2" opacity="0.15">
        <animate attributeName="opacity" values="0.15;0.04;0.15" dur="2.5s" repeatCount="indefinite" />
        <animate attributeName="r" values="36;40;36" dur="2.5s" repeatCount="indefinite" />
      </circle>

      {/* Mystic rune particles floating */}
      {[
        { cx: 30,  cy: 55, symbol: '❄', size: 8 },
        { cx: 110, cy: 40, symbol: '✦', size: 7 },
        { cx: 25,  cy: 85, symbol: '❄', size: 6 },
        { cx: 118, cy: 75, symbol: '✦', size: 7 },
        { cx: 42,  cy: 30, symbol: '❄', size: 6 },
      ].map((r, i) => (
        <text key={i} x={r.cx} y={r.cy} fontSize={r.size}
          fill="#A080E0" textAnchor="middle" opacity="0.5">
          {r.symbol}
          <animate attributeName="opacity" values="0.5;0.1;0.5" dur={`${2 + i * 0.4}s`} repeatCount="indefinite" />
          <animate attributeName="y" values={`${r.cy};${r.cy - 6};${r.cy}`} dur={`${2 + i * 0.4}s`} repeatCount="indefinite" />
        </text>
      ))}

      {/* Crystal glow ring near hands */}
      <circle cx="112" cy="90" r="12" fill="rgba(140,90,210,0.1)">
        <animate attributeName="opacity" values="0.1;0.03;0.1" dur="1.8s" repeatCount="indefinite" />
        <animate attributeName="r" values="12;16;12" dur="1.8s" repeatCount="indefinite" />
      </circle>

      {/* The crystal thermometer — faceted, prismatic */}
      <g transform="rotate(-50 112 90)">
        {/* Body — faceted crystal housing */}
        <rect x="96" y="87" width="20" height="6" rx="2" fill="#1A1428" />
        <rect x="96" y="87" width="20" height="6" rx="2" fill="none" stroke="#8B60D0" strokeWidth="0.8" />
        {/* Crystal display */}
        <rect x="98" y="88" width="14" height="4" rx="1" fill="#0A0818" />
        {/* Temp readout — pre-cog */}
        <text x="99" y="91.5" fontSize="3" fill="#B080FF" fontFamily="monospace">∞°F</text>
        {/* Corner gems */}
        <rect x="96" y="87" width="3" height="3" rx="0.5" fill="#6040B0" transform="rotate(45 97.5 88.5)" />
        <rect x="113" y="87" width="3" height="3" rx="0.5" fill="#6040B0" transform="rotate(45 114.5 88.5)" />

        {/* Crystal probe shaft — prismatic */}
        <rect x="115" y="88" width="36" height="4" rx="2" fill="#C0A8F8" />
        {/* Prism facets on shaft */}
        <path d="M117,88 L151,88 L151,90" fill="rgba(200,170,255,0.4)" />
        <path d="M117,92 L151,92 L151,90" fill="rgba(140,100,220,0.3)" />
        {/* Color spectrum hint on probe */}
        <rect x="120" y="88.5" width="5" height="3" rx="1" fill="#FF6060" opacity="0.3" />
        <rect x="126" y="88.5" width="5" height="3" rx="1" fill="#FFFF60" opacity="0.3" />
        <rect x="132" y="88.5" width="5" height="3" rx="1" fill="#60FF60" opacity="0.3" />
        <rect x="138" y="88.5" width="5" height="3" rx="1" fill="#60FFFF" opacity="0.3" />
        <rect x="144" y="88.5" width="5" height="3" rx="1" fill="#A060FF" opacity="0.3" />
        {/* Probe tip — crystal facet */}
        <path d="M150,88 L155,90 L150,92Z" fill="#8B60D0" />
        <path d="M150,88 L155,90 L150,92Z" fill="none" stroke="#C0A8F8" strokeWidth="0.5" />

        {/* Temperature aura ripple from tip */}
        <circle cx="155" cy="90" r="4" fill="none" stroke="#8B60D0" strokeWidth="0.8" opacity="0.6">
          <animate attributeName="r" values="4;10;4" dur="1.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;0;0.6" dur="1.5s" repeatCount="indefinite" />
        </circle>
      </g>
    </g>
  )
}
