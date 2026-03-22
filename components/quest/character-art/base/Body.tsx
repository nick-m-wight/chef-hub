// ============================================================
// Body — chibi base character art.
// SVG coordinate system: viewBox "0 0 160 180"
// Character center x=70, head top y=10, feet y=148
//
// TO SWAP ART STYLE: replace this file only.
// All other components use the same coordinate system,
// so replacing Body.tsx swaps the entire base look.
//
// Key anchor points used by layer components:
//   Right hand grip (tool): ~(112, 90)
//   Apron bib top:          ~(50, 71)
//   Seasonal halo center:   ~(70, 8)
// ============================================================

interface BodyProps {
  skinTone?:   string   // default warm medium
  hairColor?:  string   // default dark brown
  eyeColor?:   string   // default warm brown
  shirtColor?: string   // default signal blue
  pantsColor?: string   // default dark navy
  shoeColor?:  string   // default near-black
}

export function Body({
  skinTone   = '#F5C5A3',
  hairColor  = '#2C1A0E',
  eyeColor   = '#5C3D28',
  shirtColor = '#5B8FEF',
  pantsColor = '#2A3560',
  shoeColor  = '#1E1410',
}: BodyProps) {
  return (
    <g>
      {/* ── Ground shadow ───────────────────────────────── */}
      <ellipse cx="70" cy="163" rx="26" ry="5" fill="rgba(0,0,0,0.13)" />

      {/* ── Legs ────────────────────────────────────────── */}
      {/* Left leg */}
      <rect x="53" y="106" width="13" height="34" rx="6.5" fill={pantsColor} />
      {/* Right leg */}
      <rect x="67" y="106" width="13" height="34" rx="6.5" fill={pantsColor} />
      {/* Pant cuff highlights */}
      <rect x="53" y="118" width="13" height="3" rx="1.5" fill="rgba(255,255,255,0.08)" />
      <rect x="67" y="118" width="13" height="3" rx="1.5" fill="rgba(255,255,255,0.08)" />

      {/* ── Shoes ───────────────────────────────────────── */}
      {/* Left shoe */}
      <ellipse cx="58"  cy="141" rx="9"  ry="6"  fill={shoeColor} />
      <ellipse cx="55"  cy="139" rx="3"  ry="2"  fill="rgba(255,255,255,0.1)" />
      {/* Right shoe */}
      <ellipse cx="73"  cy="141" rx="9"  ry="6"  fill={shoeColor} />
      <ellipse cx="70"  cy="139" rx="3"  ry="2"  fill="rgba(255,255,255,0.1)" />

      {/* ── Torso / shirt ───────────────────────────────── */}
      <rect x="46" y="71" width="48" height="37" rx="10" fill={shirtColor} />
      {/* Neckline shadow */}
      <path d="M58,71 Q70,79 82,71" fill="rgba(0,0,0,0.08)" />
      {/* Subtle shirt seam / shoulder line */}
      <path d="M46,80 Q70,84 94,80" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      {/* Left breast pocket */}
      <rect x="52" y="80" width="10" height="8" rx="2" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />

      {/* ── LEFT ARM (back arm — hangs at side) ─────────── */}
      {/* rect starting at body left (x=46), angled slightly downward */}
      <rect
        x="24" y="80" width="24" height="11" rx="5.5"
        fill={skinTone}
        transform="rotate(-18 48 85)"
      />

      {/* ── RIGHT ARM (front arm — extended for tool grip) ─ */}
      {/* rect starting at body right (x=94), angled slightly downward */}
      <rect
        x="92" y="80" width="24" height="11" rx="5.5"
        fill={skinTone}
        transform="rotate(18 92 85)"
      />

      {/* ── Head ────────────────────────────────────────── */}
      <circle cx="70" cy="40" r="30" fill={skinTone} />

      {/* Ears */}
      <circle cx="40" cy="44" r="5.5" fill={skinTone} />
      <circle cx="100" cy="44" r="5.5" fill={skinTone} />
      {/* Ear inner */}
      <circle cx="40" cy="44" r="3" fill="rgba(0,0,0,0.06)" />
      <circle cx="100" cy="44" r="3" fill="rgba(0,0,0,0.06)" />

      {/* ── Hair ────────────────────────────────────────── */}
      {/* Main hair cap */}
      <path
        d="M40,36 Q39,6 70,8 Q101,6 100,36 Q96,14 70,15 Q44,14 40,36Z"
        fill={hairColor}
      />
      {/* Left side bang */}
      <path d="M40,36 Q36,52 43,60 Q38,50 44,42Z" fill={hairColor} />
      {/* Right side bang */}
      <path d="M100,36 Q104,52 97,60 Q102,50 96,42Z" fill={hairColor} />
      {/* Ahoge (small up-strand — classic chibi) */}
      <path d="M67,9 Q63,1 70,0 Q77,1 73,9" fill={hairColor} />
      {/* Hair shine */}
      <path
        d="M50,16 Q60,12 68,14"
        fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2" strokeLinecap="round"
      />

      {/* ── Eyebrows ────────────────────────────────────── */}
      <path d="M44,30 Q50,27 56,30" stroke={hairColor} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M84,30 Q90,27 96,30" stroke={hairColor} strokeWidth="2.2" fill="none" strokeLinecap="round" />

      {/* ── LEFT EYE ────────────────────────────────────── */}
      <ellipse cx="51" cy="40" rx="8.5" ry="9.5" fill="white" />
      {/* Iris */}
      <circle  cx="51" cy="41" r="6"   fill={eyeColor} />
      {/* Pupil */}
      <circle  cx="51" cy="42" r="3.5" fill="#0A0604" />
      {/* Shine — main */}
      <circle  cx="53" cy="38" r="2.5" fill="white" />
      {/* Shine — small secondary */}
      <circle  cx="48" cy="44" r="1"   fill="rgba(255,255,255,0.55)" />
      {/* Eye rim */}
      <ellipse cx="51" cy="40" rx="8.5" ry="9.5" fill="none" stroke={hairColor} strokeWidth="1.2" opacity="0.25" />

      {/* ── RIGHT EYE ───────────────────────────────────── */}
      <ellipse cx="89" cy="40" rx="8.5" ry="9.5" fill="white" />
      <circle  cx="89" cy="41" r="6"   fill={eyeColor} />
      <circle  cx="89" cy="42" r="3.5" fill="#0A0604" />
      <circle  cx="91" cy="38" r="2.5" fill="white" />
      <circle  cx="86" cy="44" r="1"   fill="rgba(255,255,255,0.55)" />
      <ellipse cx="89" cy="40" rx="8.5" ry="9.5" fill="none" stroke={hairColor} strokeWidth="1.2" opacity="0.25" />

      {/* ── Nose (tiny — chibi convention) ──────────────── */}
      <path
        d="M68,52 Q70,54 72,52"
        stroke="rgba(0,0,0,0.18)" strokeWidth="1.5" fill="none" strokeLinecap="round"
      />

      {/* ── Blush marks ─────────────────────────────────── */}
      <ellipse cx="37" cy="50" rx="7" ry="4" fill="#FFB0B0" opacity="0.5" />
      <ellipse cx="103" cy="50" rx="7" ry="4" fill="#FFB0B0" opacity="0.5" />

      {/* ── Smile ───────────────────────────────────────── */}
      <path
        d="M60,57 Q70,64 80,57"
        stroke="#5C3D28" strokeWidth="2.2" fill="none" strokeLinecap="round"
      />
    </g>
  )
}
