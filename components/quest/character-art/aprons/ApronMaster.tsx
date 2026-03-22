// ApronMaster — black waxed canvas, shorter/hip-length, premium look.
// Unlock: Level 20. The mark of someone who never stops.

export function ApronMaster() {
  return (
    <g>
      {/* Single front neck strap (waxed canvas style) */}
      <path
        d="M58,72 Q56,61 60,57 Q65,54 70,55 Q75,54 80,57 Q84,61 82,72"
        fill="none" stroke="#1A1A1A" strokeWidth="4" strokeLinecap="round"
      />
      {/* Strap metal ring detail */}
      <circle cx="70" cy="57" r="3" fill="none" stroke="#888" strokeWidth="1.5" />

      {/* Bib — darker, slightly shorter than chef apron */}
      <rect x="50" y="72" width="40" height="20" rx="5" fill="#1C1C1C" />
      <rect x="50" y="72" width="40" height="20" rx="5" fill="none" stroke="#333" strokeWidth="1" />
      {/* Waxed canvas texture hint */}
      <path d="M50,78 L90,78" stroke="#242424" strokeWidth="0.8" />
      <path d="M50,83 L90,83" stroke="#242424" strokeWidth="0.8" />
      <path d="M50,88 L90,88" stroke="#242424" strokeWidth="0.8" />
      {/* Contrast orange stitching on bib edge */}
      <rect x="52" y="74" width="36" height="16" rx="3" fill="none" stroke="#FF8C42" strokeWidth="0.8" strokeDasharray="2,2" />

      {/* Heavy waistband with metal buckle */}
      <rect x="40" y="90" width="60" height="9" rx="4" fill="#141414" />
      <rect x="40" y="90" width="60" height="9" rx="4" fill="none" stroke="#2A2A2A" strokeWidth="1" />
      {/* Buckle center */}
      <rect x="65" y="91" width="10" height="7" rx="2" fill="#555" />
      <rect x="67" y="92" width="6" height="5" rx="1" fill="#333" />

      {/* Hip-length skirt (shorter than other aprons) */}
      <path d="M40,97 Q40,118 44,124 L96,124 Q100,118 100,97 Z" fill="#1C1C1C" />
      <path d="M40,97 Q40,118 44,124 L96,124 Q100,118 100,97 Z" fill="none" stroke="#2A2A2A" strokeWidth="1" />
      {/* Contrast hem stitching */}
      <path d="M45,122 L95,122" stroke="#FF8C42" strokeWidth="1" strokeDasharray="2,2" />
      {/* Texture lines */}
      <path d="M40,104 L100,104" stroke="#242424" strokeWidth="0.7" />
      <path d="M40,111 L100,111" stroke="#242424" strokeWidth="0.7" />
      <path d="M40,118 L100,118" stroke="#242424" strokeWidth="0.7" />

      {/* Single utility pocket, no-nonsense */}
      <rect x="56" y="100" width="28" height="15" rx="2" fill="none" stroke="#333" strokeWidth="1.5" />
      {/* Pocket rivet corners */}
      <circle cx="57" cy="101" r="1.2" fill="#666" />
      <circle cx="83" cy="101" r="1.2" fill="#666" />
    </g>
  )
}
