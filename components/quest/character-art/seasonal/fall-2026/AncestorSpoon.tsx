// AncestorSpoon — Fall 2026 seasonal (Legendary).
// Ancient ladle with ghost wisps / ancestor spirit smoke rising.

export function AncestorSpoon() {
  return (
    <g>
      {/* Ghost wisps — rising spirit smoke */}
      {[
        { x: 60,  y: 25, w: 8,  dur: '3s' },
        { x: 75,  y: 30, w: 6,  dur: '2.5s' },
        { x: 45,  y: 50, w: 5,  dur: '3.5s' },
        { x: 100, y: 45, w: 7,  dur: '2.8s' },
        { x: 30,  y: 75, w: 5,  dur: '4s' },
      ].map((w, i) => (
        <ellipse key={i} cx={w.x} cy={w.y} rx={w.w / 2} ry={w.w}
          fill="rgba(180,200,220,0.25)" >
          <animate attributeName="cy" values={`${w.y};${w.y - 15};${w.y}`} dur={w.dur} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.25;0;0.25" dur={w.dur} repeatCount="indefinite" />
          <animate attributeName="rx" values={`${w.w / 2};${w.w};${w.w / 2}`} dur={w.dur} repeatCount="indefinite" />
        </ellipse>
      ))}

      {/* Ancestor spirit face suggestion (subtle — translucent above head) */}
      <circle cx="70" cy="5" r="6" fill="rgba(200,215,230,0.2)">
        <animate attributeName="opacity" values="0.2;0.05;0.2" dur="4s" repeatCount="indefinite" />
      </circle>
      {/* Spirit eyes */}
      <circle cx="67.5" cy="4" r="1" fill="rgba(180,200,220,0.4)">
        <animate attributeName="opacity" values="0.4;0.1;0.4" dur="4s" repeatCount="indefinite" />
      </circle>
      <circle cx="72.5" cy="4" r="1" fill="rgba(180,200,220,0.4)">
        <animate attributeName="opacity" values="0.4;0.1;0.4" dur="4s" repeatCount="indefinite" />
      </circle>

      {/* Gold dust particles */}
      {[
        { cx: 38,  cy: 55, r: 1.2, fill: '#FFD700' },
        { cx: 106, cy: 50, r: 1,   fill: '#FFD700' },
        { cx: 30,  cy: 90, r: 1,   fill: '#DAA520' },
        { cx: 112, cy: 85, r: 1.2, fill: '#FFD700' },
      ].map((p, i) => (
        <circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill={p.fill} opacity="0.5">
          <animate attributeName="opacity" values="0.5;0.05;0.5" dur={`${2 + i * 0.5}s`} repeatCount="indefinite" />
        </circle>
      ))}

      {/* The ancestor's ladle — old wood, deeply stained */}
      <g transform="rotate(-35 112 90)">
        {/* Handle — ancient dark wood, long */}
        <rect x="90" y="87" width="22" height="6" rx="3" fill="#2A1A0A" />
        {/* Age cracks in wood */}
        <path d="M94,87 Q95,90 94,93" stroke="#1A0A04" strokeWidth="0.7" />
        <path d="M102,87 Q103,90 102,93" stroke="#1A0A04" strokeWidth="0.7" />
        <path d="M110,87 Q111,90 110,93" stroke="#1A0A04" strokeWidth="0.7" />
        {/* Gold inlay rune on handle */}
        <text x="97" y="92" fontSize="4" fill="#DAA520" fontFamily="serif" opacity="0.7">𐌰</text>

        {/* Neck connecting to bowl */}
        <rect x="111" y="88" width="5" height="4" rx="2" fill="#1A0A04" />

        {/* Ladle bowl — wide, worn */}
        <ellipse cx="131" cy="90" rx="10" ry="7" fill="#2A1A0A" />
        <ellipse cx="131" cy="90" rx="10" ry="7" fill="none" stroke="#3A2A1A" strokeWidth="1" />
        {/* Inner bowl */}
        <ellipse cx="131" cy="90" rx="7.5" ry="5" fill="#1A0A04" />
        {/* Ancestor broth — glowing warm gold */}
        <ellipse cx="131" cy="90" rx="5.5" ry="3.8" fill="rgba(200,160,60,0.5)">
          <animate attributeName="opacity" values="0.5;0.2;0.5" dur="2.5s" repeatCount="indefinite" />
        </ellipse>
        {/* Bowl rim worn highlight */}
        <path d="M122,85 Q131,83 140,85" stroke="rgba(200,160,60,0.3)" strokeWidth="1.2" fill="none" />
      </g>
    </g>
  )
}
