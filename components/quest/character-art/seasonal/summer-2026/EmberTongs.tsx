// EmberTongs — Summer 2026 seasonal.
// Fire-forged tongs with flame trail and ember aura.

export function EmberTongs() {
  return (
    <g>
      {/* Ember glow aura — warm orange around character */}
      <ellipse cx="70" cy="100" rx="55" ry="65"
        fill="none" stroke="#FF6A00" strokeWidth="2" opacity="0.12">
        <animate attributeName="opacity" values="0.12;0.04;0.12" dur="1.8s" repeatCount="indefinite" />
      </ellipse>

      {/* Floating embers / sparks */}
      {[
        { cx: 32,  cy: 70,  r: 1.5, fill: '#FF8C00', dur: '1.5s' },
        { cx: 110, cy: 55,  r: 2,   fill: '#FF4400', dur: '2s' },
        { cx: 25,  cy: 95,  r: 1,   fill: '#FFAA00', dur: '1.8s' },
        { cx: 120, cy: 75,  r: 1.5, fill: '#FF6A00', dur: '2.2s' },
        { cx: 40,  cy: 45,  r: 1,   fill: '#FF8C00', dur: '1.6s' },
        { cx: 105, cy: 30,  r: 1.2, fill: '#FFD700', dur: '2.4s' },
        { cx: 18,  cy: 115, r: 1,   fill: '#FF4400', dur: '1.9s' },
      ].map((e, i) => (
        <circle key={i} cx={e.cx} cy={e.cy} r={e.r} fill={e.fill} opacity="0.75">
          <animate attributeName="cy" values={`${e.cy};${e.cy - 10};${e.cy}`} dur={e.dur} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.75;0.1;0.75" dur={e.dur} repeatCount="indefinite" />
        </circle>
      ))}

      {/* Flame wisp at grip — rises upward from tong tips */}
      <path d="M130,72 Q135,60 128,55 Q132,58 138,52 Q133,62 140,58 Q136,68 130,72Z"
        fill="#FF6A00" opacity="0.7">
        <animate attributeName="opacity" values="0.7;0.2;0.7" dur="1.2s" repeatCount="indefinite" />
      </path>
      <path d="M130,72 Q133,63 128,59 Q131,62 135,57 Q131,65 136,62 Q133,70 130,72Z"
        fill="#FFD700" opacity="0.5">
        <animate attributeName="opacity" values="0.5;0.1;0.5" dur="1s" repeatCount="indefinite" />
      </path>

      {/* The tongs — held in right hand */}
      <g transform="rotate(-30 112 90)">
        {/* Tong spring / hinge at grip */}
        <rect x="106" y="87" width="8" height="6" rx="2" fill="#4A2A10" />
        {/* Spring coil suggestion */}
        <path d="M107,89 Q110,86 113,89 Q110,92 107,89" fill="none" stroke="#6A4A30" strokeWidth="1" />

        {/* Upper arm */}
        <rect x="96" y="86.5" width="12" height="4.5" rx="2" fill="#1A1A1A" />
        {/* Lower arm */}
        <rect x="96" y="89" width="12" height="4.5" rx="2" fill="#1A1A1A" />

        {/* Upper arm extension */}
        <path d="M114,86.5 L144,79 Q146,78 145,80 L114,91Z" fill="#2A2A2A" />
        {/* Lower arm extension */}
        <path d="M114,91 L144,98 Q146,99 145,97 L114,94Z" fill="#2A2A2A" />

        {/* Tip grip serrations */}
        {[79, 81, 83].map((y, i) => (
          <path key={i} d={`M144,${y} L147,${y + 1} L144,${y + 2}`} fill="none" stroke="#444" strokeWidth="0.8" />
        ))}
        {[97, 99, 101].map((y, i) => (
          <path key={i} d={`M144,${y} L147,${y - 1} L144,${y - 2}`} fill="none" stroke="#444" strokeWidth="0.8" />
        ))}

        {/* Metal gleam on tong arms */}
        <line x1="116" y1="80" x2="142" y2="80" stroke="rgba(255,255,255,0.15)" strokeWidth="0.8" />
        <line x1="116" y1="98" x2="142" y2="98" stroke="rgba(255,255,255,0.15)" strokeWidth="0.8" />
      </g>
    </g>
  )
}
