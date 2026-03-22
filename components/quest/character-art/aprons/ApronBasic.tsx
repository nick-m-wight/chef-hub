// ApronBasic — canvas/linen apron, cream tones.
// Unlock: Level 3. The first real cook's layer.
// Sits over the body torso (y=71 area), leaves arms/head free.

export function ApronBasic() {
  return (
    <g>
      {/* Neck strap loops behind head */}
      <path
        d="M54,72 Q50,62 56,58 Q62,55 70,56 Q78,55 84,58 Q90,62 86,72"
        fill="none" stroke="#D4C89E" strokeWidth="3" strokeLinecap="round"
      />

      {/* Bib (upper apron — covers chest) */}
      <rect x="50" y="72" width="40" height="20" rx="4" fill="#F2EAD4" />
      <rect x="50" y="72" width="40" height="20" rx="4" fill="none" stroke="#D4C89E" strokeWidth="1" />
      {/* Bib center crease */}
      <line x1="70" y1="73" x2="70" y2="91" stroke="#E0D6BC" strokeWidth="0.8" strokeDasharray="2,2" />

      {/* Waistband */}
      <rect x="40" y="90" width="60" height="7" rx="3.5" fill="#D4C89E" />
      {/* Waistband tie knot suggestion */}
      <ellipse cx="70" cy="93.5" rx="5" ry="3" fill="#C4B88E" />

      {/* Apron skirt */}
      <path d="M40,95 Q40,124 44,132 L96,132 Q100,124 100,95 Z" fill="#F2EAD4" />
      <path d="M40,95 Q40,124 44,132 L96,132 Q100,124 100,95 Z" fill="none" stroke="#D4C89E" strokeWidth="1" />
      {/* Skirt center crease */}
      <line x1="70" y1="96" x2="70" y2="131" stroke="#E0D6BC" strokeWidth="0.8" strokeDasharray="3,3" />

      {/* Pocket */}
      <rect x="56" y="108" width="28" height="16" rx="3" fill="none" stroke="#D4C89E" strokeWidth="1.5" />
      {/* Pocket divider */}
      <line x1="70" y1="108" x2="70" y2="124" stroke="#D4C89E" strokeWidth="1" />
    </g>
  )
}
