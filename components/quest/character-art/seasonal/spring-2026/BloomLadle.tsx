// BloomLadle — Spring 2026 seasonal.
// Cherry-wood ladle with flower crown on character's head.

export function BloomLadle() {
  return (
    <g>
      {/* Flower crown on head */}
      {[
        { cx: 50,  cy: 14, fill: '#FFB6C1' },
        { cx: 60,  cy: 11, fill: '#FF8FAB' },
        { cx: 70,  cy: 10, fill: '#FFB6C1' },
        { cx: 80,  cy: 11, fill: '#FF8FAB' },
        { cx: 90,  cy: 14, fill: '#FFB6C1' },
      ].map((f, i) => (
        <g key={i}>
          {/* Petals */}
          {[0, 72, 144, 216, 288].map((angle, j) => (
            <ellipse
              key={j}
              cx={f.cx + 3 * Math.cos((angle * Math.PI) / 180)}
              cy={f.cy + 3 * Math.sin((angle * Math.PI) / 180)}
              rx="2.5" ry="1.5"
              fill={f.fill}
              transform={`rotate(${angle} ${f.cx} ${f.cy})`}
              opacity="0.85"
            />
          ))}
          {/* Flower center */}
          <circle cx={f.cx} cy={f.cy} r="1.8" fill="#FFD700" />
        </g>
      ))}

      {/* Green vine connecting flowers */}
      <path
        d="M50,14 Q60,18 70,10 Q80,18 90,14"
        fill="none" stroke="#5A8A3A" strokeWidth="1.5" strokeLinecap="round"
      />

      {/* Floating petals */}
      {[
        { x: 28, y: 55, fill: '#FFB6C1', dur: '3s' },
        { x: 110, y: 45, fill: '#FF8FAB', dur: '2.5s' },
        { x: 22, y: 90, fill: '#FFD700', dur: '3.5s' },
        { x: 114, y: 80, fill: '#FFB6C1', dur: '2.8s' },
      ].map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="2.5" fill={p.fill} opacity="0.6">
          <animate attributeName="cy" values={`${p.y};${p.y + 8};${p.y}`} dur={p.dur} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;0.15;0.6" dur={p.dur} repeatCount="indefinite" />
        </circle>
      ))}

      {/* The ladle — held in right hand, cherry wood */}
      <g transform="rotate(-35 112 90)">
        {/* Handle (cherry wood — warm reddish-brown) */}
        <rect x="96" y="87" width="26" height="6" rx="3" fill="#8B3A3A" />
        {/* Wood grain */}
        <line x1="98" y1="88.5" x2="120" y2="88.5" stroke="#7A2A2A" strokeWidth="0.8" strokeDasharray="3,2" />
        <line x1="98" y1="91"   x2="118" y2="91"   stroke="#9A4A4A" strokeWidth="0.5" strokeDasharray="4,3" />

        {/* Ladle neck */}
        <rect x="121" y="88" width="4" height="4" rx="2" fill="#7A2A2A" />

        {/* Ladle bowl — wider than spoon */}
        <ellipse cx="131" cy="90" rx="9" ry="6.5" fill="#8B3A3A" />
        <ellipse cx="131" cy="90" rx="9" ry="6.5" fill="none" stroke="#7A2A2A" strokeWidth="1" />
        {/* Inner bowl */}
        <ellipse cx="131" cy="90" rx="6.5" ry="4.5" fill="#7A2A2A" />
        {/* Bowl content shimmer (magical broth) */}
        <ellipse cx="131" cy="90" rx="5" ry="3.5" fill="rgba(255,200,100,0.2)" />
        {/* Bowl highlight */}
        <ellipse cx="130" cy="88.5" rx="3.5" ry="1.8" fill="rgba(255,255,255,0.15)" />

        {/* Small cherry blossom on handle */}
        <circle cx="108" cy="85" r="3" fill="#FFB6C1" opacity="0.8" />
        <circle cx="108" cy="85" r="1.2" fill="#FFD700" opacity="0.9" />
      </g>
    </g>
  )
}
