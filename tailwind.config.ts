import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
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
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'serif'],
        sans: ['var(--font-syne)', 'sans-serif'],
        mono: ['var(--font-dm-mono)', 'monospace'],
      },
      animation: {
        'pulse-slow':         'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in-right':     'slideInRight 0.25s ease-out',
      },
      keyframes: {
        slideInRight: {
          from: { transform: 'translateX(100%)' },
          to:   { transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
