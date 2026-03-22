// HarvestCleaver — Fall 2026 seasonal.
// Heavy cleaver with falling leaf particles and amber aura.

export function HarvestCleaver() {
  return (
    <g>
      {/* Amber fall aura */}
      <ellipse cx="70" cy="90" rx="52" ry="62"
        fill="none" stroke="#D4700A" strokeWidth="2" opacity="0.1">
        <animate attributeName="opacity" values="0.1;0.03;0.1" dur="2.5s" repeatCount="indefinite" />
      </ellipse>

      {/* Falling leaves */}
      {[
        { cx: 30,  cy: 40,  fill: '#D4700A', dur: '3s',   dy: 20 },
        { cx: 108, cy: 30,  fill: '#C84A00', dur: '2.5s', dy: 18 },
        { cx: 22,  cy: 70,  fill: '#E8A020', dur: '3.5s', dy: 22 },
        { cx: 115, cy: 65,  fill: '#D4700A', dur: '2.8s', dy: 16 },
        { cx: 50,  cy: 20,  fill: '#B83A00', dur: '4s',   dy: 25 },
        { cx: 92,  cy: 22,  fill: '#E8A020', dur: '3.2s', dy: 20 },
      ].map((l, i) => (
        <path key={i}
          d={`M${l.cx},${l.cy} Q${l.cx + 4},${l.cy - 5} ${l.cx + 8},${l.cy} Q${l.cx + 4},${l.cy + 4} ${l.cx},${l.cy}Z`}
          fill={l.fill} opacity="0.7"
          transform={`rotate(${i * 25} ${l.cx + 4} ${l.cy})`}
        >
          <animate attributeName="cy" values={`${l.cy};${l.cy + l.dy};${l.cy}`} dur={l.dur} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.7;0.15;0.7" dur={l.dur} repeatCount="indefinite" />
        </path>
      ))}

      {/* The cleaver — held in right hand, heavy and wide */}
      <g transform="rotate(-25 112 90)">
        {/* Handle — wrapped leather */}
        <rect x="96" y="87" width="16" height="6" rx="3" fill="#3D2010" />
        {/* Leather wrap binding lines */}
        {[98, 101, 104, 108].map((x, i) => (
          <line key={i} x1={x} y1="87" x2={x} y2="93" stroke="#2A1408" strokeWidth="1.2" />
        ))}
        {/* Handle bolster */}
        <rect x="111" y="85" width="4" height="10" rx="1.5" fill="#6A6060" />

        {/* Cleaver blade — wide rectangular */}
        <path d="M115,83 L148,80 L150,78 L152,100 L150,102 L148,100 L115,97 Z" fill="#A0A8B0" />
        <path d="M115,83 L148,80 L150,78 L152,100 L150,102 L148,100 L115,97 Z"
          fill="none" stroke="#808890" strokeWidth="0.8" />
        {/* Blade fuller hole */}
        <circle cx="136" cy="90" r="4" fill="#888894" />
        <circle cx="136" cy="90" r="4" fill="none" stroke="#7A7880" strokeWidth="0.8" />
        {/* Blade edge highlight */}
        <line x1="115" y1="97" x2="150" y2="102" stroke="rgba(255,255,255,0.4)" strokeWidth="0.8" />
        {/* Blade spine */}
        <line x1="115" y1="83" x2="150" y2="78" stroke="#909098" strokeWidth="0.6" />
        {/* Harvest engraving */}
        <path d="M120,85 Q124,82 128,85 Q124,88 120,85" fill="none" stroke="#D4700A" strokeWidth="0.7" opacity="0.6" />
      </g>
    </g>
  )
}
