// SolarMortar — Summer 2026 seasonal.
// Sun halo crown + mortar radiating heat.

export function SolarMortar() {
  return (
    <g>
      {/* Sun halo above head — rotating rays */}
      <circle cx="70" cy="10" r="8" fill="#FFD700" opacity="0.9">
        <animate attributeName="opacity" values="0.9;0.5;0.9" dur="2s" repeatCount="indefinite" />
      </circle>
      {/* Halo rays */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
        const rad = (angle * Math.PI) / 180
        const x1 = 70 + 10 * Math.cos(rad)
        const y1 = 10 + 10 * Math.sin(rad)
        const x2 = 70 + 16 * Math.cos(rad)
        const y2 = 10 + 16 * Math.sin(rad)
        return (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke="#FFD700" strokeWidth="1.5" strokeLinecap="round" opacity="0.7">
            <animate attributeName="opacity" values="0.7;0.2;0.7" dur={`${1.5 + i * 0.15}s`} repeatCount="indefinite" />
          </line>
        )
      })}

      {/* Heat shimmer dots around character */}
      {[
        { cx: 35,  cy: 80,  fill: '#FFD700' },
        { cx: 108, cy: 70,  fill: '#FF8C00' },
        { cx: 28,  cy: 100, fill: '#FFD700' },
        { cx: 115, cy: 100, fill: '#FF6A00' },
      ].map((d, i) => (
        <circle key={i} cx={d.cx} cy={d.cy} r="1.5" fill={d.fill} opacity="0.5">
          <animate attributeName="opacity" values="0.5;0.05;0.5" dur={`${1.8 + i * 0.3}s`} repeatCount="indefinite" />
          <animate attributeName="cy" values={`${d.cy};${d.cy - 6};${d.cy}`} dur={`${1.8 + i * 0.3}s`} repeatCount="indefinite" />
        </circle>
      ))}

      {/* Solar warmth ring */}
      <circle cx="70" cy="90" r="50" fill="none" stroke="#FF8C00" strokeWidth="1" opacity="0.08">
        <animate attributeName="r" values="50;56;50" dur="3s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.08;0.02;0.08" dur="3s" repeatCount="indefinite" />
      </circle>

      {/* Mortar held in right hand — stone, sun-warmed */}
      <g transform="rotate(-15 112 90)">
        {/* Pestle handle */}
        <rect x="96" y="87" width="16" height="6" rx="3" fill="#C8A860" />
        {/* Solar engravings on pestle */}
        <circle cx="104" cy="90" r="2" fill="none" stroke="#FFD700" strokeWidth="0.8" opacity="0.6" />

        {/* Mortar bowl (sits in front) — deeper stone bowl */}
        <ellipse cx="128" cy="93" rx="14" ry="9" fill="#B89848" />
        <ellipse cx="128" cy="93" rx="14" ry="9" fill="none" stroke="#A08830" strokeWidth="1.2" />
        {/* Bowl inner */}
        <ellipse cx="128" cy="93" rx="10" ry="6.5" fill="#A08830" />
        {/* Spice paste glow inside bowl */}
        <ellipse cx="128" cy="93" rx="7" ry="4.5" fill="rgba(255,160,0,0.35)" />
        {/* Bowl highlights */}
        <path d="M116,88 Q128,85 140,88" stroke="rgba(255,255,255,0.15)" strokeWidth="1" fill="none" />

        {/* Pestle head (resting in bowl) */}
        <circle cx="124" cy="89" r="6" fill="#C8A860" />
        <circle cx="124" cy="89" r="6" fill="none" stroke="#A08830" strokeWidth="0.8" />
        <ellipse cx="122" cy="87" rx="3.5" ry="2" fill="rgba(255,255,255,0.15)" />
      </g>
    </g>
  )
}
