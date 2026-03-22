import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    // lib/quest/items.ts enumerates all DB-stored css_value strings — include for JIT
    "./lib/quest/items.ts",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#09090F',      // page background
        deep: '#111118',    // section backgrounds
        panel: '#16161F',   // cards, panels
        raised: '#1C1C28',  // elevated elements
        slate: '#242434',   // hover states
        signal: '#5B8FEF',  // primary accent (CTAs, active states)
        sky: '#A8C8FF',     // secondary blue
        ice: '#E8EFFF',     // primary text
        mid: '#A8AABC',     // secondary text  (was #72748A — lifted for readability)
        muted: '#686A84',   // disabled/placeholder (was #3A3A50 — lifted for readability)
        red: '#FF3355',     // live indicators, errors
        amber: '#FF8C42',   // tips, warm accents
        green: '#3DDB84',   // booking, success
        gold: '#FFD566',    // reserved tier
        quest: {
          gold:        '#C9A84C',
          'gold-light':'#F0D080',
          'gold-dim':  '#7A6030',
          panel:       '#08060A',
          xp:          '#78B820',
          'xp-dark':   '#304810',
          daily:       '#5090D0',
          'daily-dark':'#204880',
        },
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'serif'],
        sans: ['var(--font-syne)', 'sans-serif'],
        mono: ['var(--font-dm-mono)', 'monospace'],
      },
      animation: {
        'pulse-slow':         'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in-right':     'slideInRight 0.25s ease-out',
        'flicker':            'flicker 2.5s ease-in-out infinite',
        'float':              'float 4s ease-in-out infinite',
        'xp-fill':            'xpFill 1s ease-out forwards',
        'quest-glow':         'questGlow 2s ease-in-out infinite',
      },
      keyframes: {
        slideInRight: {
          from: { transform: 'translateX(100%)' },
          to:   { transform: 'translateX(0)' },
        },
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.6' },
          '75%':      { opacity: '0.85' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-4px)' },
        },
        xpFill: {
          from: { width: '0%' },
          to:   { width: 'var(--xp-pct)' },
        },
        questGlow: {
          '0%, 100%': { boxShadow: '0 0 6px rgba(201,168,76,0.4)' },
          '50%':      { boxShadow: '0 0 18px rgba(201,168,76,0.9)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
