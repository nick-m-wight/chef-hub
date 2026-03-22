// FairyWhisk — Spring 2026 seasonal.
// Golden whisk with petal sparkles. Renders as tool overlay + aura.

export function FairyWhisk() {
  return (
    <g>
      {/* Petal sparkles floating around character */}
      {[
        { cx: 30,  cy: 55, r: 3,   op: 0.7, fill: '#FFB6C1' },
        { cx: 108, cy: 30, r: 2.5, op: 0.6, fill: '#FFC0CB' },
        { cx: 20,  cy: 80, r: 2,   op: 0.5, fill: '#FFB6C1' },
        { cx: 115, cy: 60, r: 2,   op: 0.5, fill: '#FFD700' },
        { cx: 45,  cy: 25, r: 1.5, op: 0.4, fill: '#FFC0CB' },
        { cx: 90,  cy: 18, r: 1.5, op: 0.6, fill: '#FFB6C1' },
        { cx: 22,  cy: 105, r: 2,  op: 0.4, fill: '#FFD700' },
      ].map((p, i) => (
        <circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill={p.fill} opacity={p.op}>
          <animate attributeName="opacity" values={`${p.op};0.1;${p.op}`} dur={`${2 + i * 0.4}s`} repeatCount="indefinite" />
        </circle>
      ))}

      {/* Petal shapes */}
      {[
        { x: 24, y: 48, rot: 30 },
        { x: 112, y: 48, rot: -20 },
        { x: 18, y: 95, rot: 60 },
      ].map((p, i) => (
        <path
          key={i}
          d={`M${p.x},${p.y} Q${p.x + 4},${p.y - 6} ${p.x + 8},${p.y} Q${p.x + 4},${p.y + 4} ${p.x},${p.y}Z`}
          fill="#FFB6C1"
          opacity="0.65"
          transform={`rotate(${p.rot} ${p.x + 4} ${p.y})`}
        >
          <animate attributeName="opacity" values="0.65;0.2;0.65" dur={`${2.5 + i * 0.5}s`} repeatCount="indefinite" />
        </path>
      ))}

      {/* The whisk itself — held in right hand, golden */}
      <g transform="rotate(-40 112 90)">
        {/* Handle */}
        <rect x="96" y="87" width="16" height="6" rx="3" fill="#B8860B" />
        <rect x="96" y="87" width="16" height="6" rx="3" fill="none" stroke="#FFD700" strokeWidth="0.8" />
        {/* Handle shine */}
        <rect x="98" y="88" width="12" height="2" rx="1" fill="rgba(255,215,0,0.3)" />

        {/* Whisk loop group */}
        <g>
          {/* Outer loop frame */}
          <path d="M112,87 Q122,80 126,90 Q122,100 112,93" fill="none" stroke="#FFD700" strokeWidth="1.8" />
          {/* Inner wire loops */}
          <path d="M112,88 Q118,82 122,90 Q118,98 112,92" fill="none" stroke="#FFD700" strokeWidth="1.2" />
          <path d="M112,88.5 Q116,84 119,90 Q116,96 112,91.5" fill="none" stroke="#FFD700" strokeWidth="1" />
          <path d="M112,89 Q114,86 116,90 Q114,94 112,91" fill="none" stroke="#DAA520" strokeWidth="0.8" />
        </g>

        {/* Golden sparkle at whisk tip */}
        <path d="M126,90 L129,87 L126,90 L129,93 L126,90 L123,87 L126,90 L123,93Z"
          fill="#FFD700" opacity="0.9">
          <animate attributeName="opacity" values="0.9;0.3;0.9" dur="1.2s" repeatCount="indefinite" />
        </path>
      </g>

      {/* Soft golden glow aura around head */}
      <circle cx="70" cy="40" r="36" fill="none" stroke="#FFD700" strokeWidth="1.5" opacity="0.2">
        <animate attributeName="opacity" values="0.2;0.08;0.2" dur="2s" repeatCount="indefinite" />
      </circle>
    </g>
  )
}
