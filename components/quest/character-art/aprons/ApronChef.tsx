// ApronChef — cross-back straps, white cotton, double bib.
// Unlock: Level 10. The real chef's apron.

export function ApronChef() {
  return (
    <g>
      {/* Cross-back straps — go over shoulders, cross at back */}
      {/* Left strap (from bib top-left, over right shoulder) */}
      <path
        d="M54,72 Q44,65 46,58 Q48,54 58,56"
        fill="none" stroke="#E8E8E8" strokeWidth="3.5" strokeLinecap="round"
      />
      {/* Right strap (from bib top-right, over left shoulder) */}
      <path
        d="M86,72 Q96,65 94,58 Q92,54 82,56"
        fill="none" stroke="#E8E8E8" strokeWidth="3.5" strokeLinecap="round"
      />

      {/* Double bib (white cotton — slightly fuller than basic) */}
      <rect x="48" y="71" width="44" height="22" rx="5" fill="#FAFAFA" />
      <rect x="48" y="71" width="44" height="22" rx="5" fill="none" stroke="#D8D8D8" strokeWidth="1" />
      {/* Bib inner stitching detail */}
      <rect x="52" y="74" width="36" height="16" rx="3" fill="none" stroke="#EBEBEB" strokeWidth="0.8" strokeDasharray="2,2" />

      {/* Waistband — wider, more structured */}
      <rect x="38" y="91" width="64" height="8" rx="4" fill="#D8D8D8" />
      {/* Waist tie knots on sides */}
      <path d="M38,92 Q30,94 34,97 Q38,100 38,99" fill="#D0D0D0" />
      <path d="M102,92 Q110,94 106,97 Q102,100 102,99" fill="#D0D0D0" />

      {/* Apron skirt — longer, more structured */}
      <path d="M38,97 Q37,126 42,135 L98,135 Q103,126 102,97 Z" fill="#FAFAFA" />
      <path d="M38,97 Q37,126 42,135 L98,135 Q103,126 102,97 Z" fill="none" stroke="#D8D8D8" strokeWidth="1" />
      {/* Hemline stitching */}
      <path d="M43,133 L97,133" stroke="#D0D0D0" strokeWidth="1.5" strokeDasharray="3,2" />

      {/* Two pockets */}
      <rect x="46" y="107" width="22" height="18" rx="3" fill="none" stroke="#D0D0D0" strokeWidth="1.5" />
      <rect x="72" y="107" width="22" height="18" rx="3" fill="none" stroke="#D0D0D0" strokeWidth="1.5" />
      {/* Pen in left pocket suggestion */}
      <line x1="52" y1="107" x2="52" y2="103" stroke="#5B8FEF" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  )
}
