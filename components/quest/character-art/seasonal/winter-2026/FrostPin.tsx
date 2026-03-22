// FrostPin — Winter 2026 seasonal.
// Ice-crystal rolling pin with snowflake particles and blue aura.

export function FrostPin() {
  return (
    <g>
      {/* Frost aura — cool blue */}
      <ellipse cx="70" cy="90" rx="52" ry="62"
        fill="none" stroke="#60B8E0" strokeWidth="2" opacity="0.1">
        <animate attributeName="opacity" values="0.1;0.03;0.1" dur="3s" repeatCount="indefinite" />
      </ellipse>

      {/* Snowflake particles */}
      {[
        { cx: 28,  cy: 50,  size: 4, dur: '3s' },
        { cx: 115, cy: 45,  size: 3, dur: '2.5s' },
        { cx: 22,  cy: 85,  size: 3, dur: '3.5s' },
        { cx: 118, cy: 80,  size: 4, dur: '2.8s' },
        { cx: 50,  cy: 25,  size: 2, dur: '4s' },
        { cx: 95,  cy: 20,  size: 2, dur: '3.2s' },
        { cx: 35,  cy: 110, size: 3, dur: '2.6s' },
      ].map((s, i) => (
        <g key={i}>
          {/* 6-pointed snowflake */}
          {[0, 60, 120].map((angle, j) => {
            const rad = (angle * Math.PI) / 180
            return (
              <g key={j}>
                <line
                  x1={s.cx - s.size * Math.cos(rad)} y1={s.cy - s.size * Math.sin(rad)}
                  x2={s.cx + s.size * Math.cos(rad)} y2={s.cy + s.size * Math.sin(rad)}
                  stroke="#A0D4F0" strokeWidth="0.8" opacity="0.6"
                />
              </g>
            )
          })}
          <animate attributeName="opacity" values="0.6;0.1;0.6" dur={s.dur} repeatCount="indefinite" />
        </g>
      ))}

      {/* The rolling pin — icy blue-white, crystal clear */}
      <g transform="rotate(-30 112 90)">
        {/* Left handle */}
        <rect x="90" y="88" width="10" height="5" rx="2.5" fill="#D0E8F8" />
        <ellipse cx="90" cy="90.5" rx="3" ry="4" fill="#B8D8F0" />

        {/* Main cylinder body */}
        <rect x="98" y="85" width="44" height="10" rx="5" fill="#E8F4FF" />
        <rect x="98" y="85" width="44" height="10" rx="5" fill="none" stroke="#A0C8E8" strokeWidth="1" />
        {/* Frost crystal texture on cylinder */}
        <path d="M102,87 L106,90 L102,93" fill="none" stroke="rgba(160,200,230,0.4)" strokeWidth="0.7" />
        <path d="M110,87 L114,90 L110,93" fill="none" stroke="rgba(160,200,230,0.4)" strokeWidth="0.7" />
        <path d="M118,87 L122,90 L118,93" fill="none" stroke="rgba(160,200,230,0.4)" strokeWidth="0.7" />
        <path d="M126,87 L130,90 L126,93" fill="none" stroke="rgba(160,200,230,0.4)" strokeWidth="0.7" />
        <path d="M134,87 L138,90 L134,93" fill="none" stroke="rgba(160,200,230,0.4)" strokeWidth="0.7" />
        {/* Ice gleam */}
        <rect x="100" y="86" width="40" height="3" rx="1.5" fill="rgba(255,255,255,0.35)" />
        {/* Cold shimmer */}
        <rect x="100" y="92" width="40" height="2" rx="1" fill="rgba(160,200,230,0.2)" />

        {/* Right handle */}
        <ellipse cx="142" cy="90.5" rx="3" ry="4" fill="#B8D8F0" />
        <rect x="142" y="88" width="10" height="5" rx="2.5" fill="#D0E8F8" />

        {/* Crystal snowflake on cylinder center */}
        {[0, 60, 120].map((angle, i) => {
          const rad = (angle * Math.PI) / 180
          return (
            <line key={i}
              x1={120 - 4 * Math.cos(rad)} y1={90 - 4 * Math.sin(rad)}
              x2={120 + 4 * Math.cos(rad)} y2={90 + 4 * Math.sin(rad)}
              stroke="#60B8E0" strokeWidth="1.2" strokeLinecap="round"
            />
          )
        })}
        <circle cx="120" cy="90" r="1.5" fill="#A0D4F0" />
      </g>
    </g>
  )
}
