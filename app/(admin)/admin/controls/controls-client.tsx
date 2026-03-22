'use client'

import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'

// ── Base projections (Year 1–5) ───────────────────────────────────────────────
const BASE_CHEFS   = [80,  300,  750,  1500, 3000]
const BASE_VIEWERS = [5000, 25000, 80000, 200000, 450000]

// ── Revenue stream defaults ───────────────────────────────────────────────────
interface StreamConfig {
  label:       string
  category:    string
  pct:         number   // chef share that goes to ChefHub (as %)
  rate:        number   // default ChefHub take %
  penetration: number   // % of viewers/chefs that convert
  avgMonthly:  number   // avg monthly $ per converted user
  perChef:     boolean  // true = per-chef metric, false = per-viewer
  description: string
}

const DEFAULT_STREAMS: StreamConfig[] = [
  {
    label: 'ChefHub Premium',
    category: 'Subscriptions',
    pct: 100, rate: 100, penetration: 8, avgMonthly: 11,
    perChef: false,
    description: '$9–$13/mo platform subscription',
  },
  {
    label: 'Chef Channel Subs',
    category: 'Subscriptions',
    pct: 30, rate: 30, penetration: 12, avgMonthly: 7,
    perChef: false,
    description: '30% of $5–$9/mo per chef channel sub',
  },
  {
    label: 'Live Tips',
    category: 'Live',
    pct: 12, rate: 12, penetration: 5, avgMonthly: 15,
    perChef: false,
    description: '12% platform fee on tips',
  },
  {
    label: 'In-Home Bookings',
    category: 'Experiences',
    pct: 18, rate: 18, penetration: 2, avgMonthly: 300,
    perChef: false,
    description: '15–20% booking fee per dinner',
  },
  {
    label: 'Popup Tickets',
    category: 'Experiences',
    pct: 7, rate: 7, penetration: 3, avgMonthly: 45,
    perChef: false,
    description: '6–8% of popup ticket revenue',
  },
  {
    label: 'Class Tickets',
    category: 'Experiences',
    pct: 10, rate: 10, penetration: 4, avgMonthly: 30,
    perChef: false,
    description: '8–12% of class ticket revenue',
  },
  {
    label: 'Chef Merch (POD)',
    category: 'Commerce',
    pct: 15, rate: 15, penetration: 3, avgMonthly: 40,
    perChef: false,
    description: '15% of Printful POD merch sales',
  },
  {
    label: 'Cook-Along Kits',
    category: 'Commerce',
    pct: 100, rate: 100, penetration: 4, avgMonthly: 5.09,
    perChef: false,
    description: '$5.09 net per kit order',
  },
  {
    label: 'Restream Add-on',
    category: 'Add-ons',
    pct: 100, rate: 100, penetration: 15, avgMonthly: 59,
    perChef: true,
    description: 'Avg $49–$69/mo per chef, net ~$10–$30',
  },
  {
    label: 'Smart Scale Sales',
    category: 'Commerce',
    pct: 100, rate: 100, penetration: 2, avgMonthly: 54 / 12,
    perChef: false,
    description: '$54 gross margin per unit (~$4.50/mo amortized)',
  },
]

const CATEGORIES = ['All', 'Subscriptions', 'Live', 'Experiences', 'Commerce', 'Add-ons']

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000)     return `$${(n / 1_000).toFixed(1)}K`
  return `$${n.toFixed(0)}`
}

function fmtPct(n: number) {
  return `${n.toFixed(1)}%`
}

export default function ControlsClient() {
  const [year, setYear]   = useState(0)   // index 0–4
  const [streams, setStreams] = useState<StreamConfig[]>(DEFAULT_STREAMS)
  const [activeCategory, setActiveCategory] = useState('All')

  const chefs   = BASE_CHEFS[year]
  const viewers = BASE_VIEWERS[year]

  function updateStream(i: number, field: keyof StreamConfig, val: number) {
    setStreams(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: val } : s))
  }

  const revenue = useMemo(() => {
    return streams.map(s => {
      const base = s.perChef ? chefs : viewers
      const converted = base * (s.penetration / 100)
      const monthly = converted * s.avgMonthly * (s.rate / 100)
      const annual  = monthly * 12
      return { stream: s, monthly, annual }
    })
  }, [streams, chefs, viewers])

  const totalMonthly = revenue.reduce((sum, r) => sum + r.monthly, 0)
  const totalAnnual  = revenue.reduce((sum, r) => sum + r.annual, 0)

  const visible = activeCategory === 'All'
    ? revenue
    : revenue.filter(r => r.stream.category === activeCategory)

  const revenuePerChef   = totalAnnual / chefs
  const revenuePerViewer = totalAnnual / viewers

  return (
    <main className="p-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Business Controls</h1>
        <p className="text-mid text-sm mt-1">Financial projection model — UI only, not persisted</p>
      </div>

      {/* Year selector + summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
        {BASE_CHEFS.map((_, i) => (
          <button
            key={i}
            onClick={() => setYear(i)}
            className={cn(
              'rounded-xl border p-4 text-left transition-all',
              year === i
                ? 'border-signal bg-signal/10 text-ice'
                : 'border-raised bg-panel text-mid hover:border-slate hover:text-ice'
            )}
          >
            <div className="text-xs font-mono uppercase tracking-wider mb-1.5">Year {i + 1}</div>
            <div className="font-serif text-lg font-bold">{BASE_CHEFS[i].toLocaleString()}</div>
            <div className="text-[11px] font-mono text-muted">chefs</div>
            <div className="font-serif text-sm mt-1">{(BASE_VIEWERS[i] / 1000).toFixed(0)}K</div>
            <div className="text-[11px] font-mono text-muted">viewers</div>
          </button>
        ))}
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Monthly Revenue',  value: fmt(totalMonthly),      color: 'text-green' },
          { label: 'Annual Revenue',   value: fmt(totalAnnual),       color: 'text-green' },
          { label: 'Revenue / Chef',   value: fmt(revenuePerChef),    color: 'text-signal' },
          { label: 'Revenue / Viewer', value: fmt(revenuePerViewer),  color: 'text-amber' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-panel border border-raised rounded-xl p-5">
            <div className="text-xs font-mono text-muted uppercase tracking-wider mb-2">{label}</div>
            <div className={cn('text-3xl font-serif font-bold', color)}>{value}</div>
          </div>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-mono transition-colors',
              activeCategory === cat
                ? 'bg-signal text-white'
                : 'bg-raised text-mid hover:text-ice'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Revenue stream table */}
      <div className="bg-panel border border-raised rounded-xl overflow-hidden mb-8">
        <div className="grid grid-cols-[1fr_100px_80px_100px_100px_100px] gap-0 border-b border-raised">
          {['Stream', 'Penetration', 'Take %', 'Avg/mo', 'Monthly', 'Annual'].map(h => (
            <div key={h} className="px-4 py-3 text-[11px] font-mono text-muted uppercase tracking-wider">{h}</div>
          ))}
        </div>

        {visible.map(({ stream, monthly, annual }, idx) => {
          const globalIdx = streams.indexOf(stream)
          return (
            <div
              key={stream.label}
              className={cn(
                'grid grid-cols-[1fr_100px_80px_100px_100px_100px] gap-0 border-b border-raised/50 items-center',
                idx % 2 === 0 ? 'bg-panel' : 'bg-deep'
              )}
            >
              {/* Label */}
              <div className="px-4 py-3">
                <div className="text-sm text-ice font-medium">{stream.label}</div>
                <div className="text-[11px] text-muted font-mono mt-0.5">{stream.description}</div>
              </div>

              {/* Penetration slider */}
              <div className="px-3 py-2">
                <input
                  type="range" min={0} max={50} step={0.5}
                  value={stream.penetration}
                  onChange={e => updateStream(globalIdx, 'penetration', parseFloat(e.target.value))}
                  className="w-full accent-signal"
                />
                <div className="text-[10px] font-mono text-mid text-center mt-0.5">
                  {fmtPct(stream.penetration)}
                </div>
              </div>

              {/* Rate */}
              <div className="px-3 py-2 text-center">
                <div className="text-sm font-mono text-signal">{stream.rate}%</div>
              </div>

              {/* Avg monthly */}
              <div className="px-3 py-2">
                <input
                  type="number" min={0} step={0.5}
                  value={stream.avgMonthly}
                  onChange={e => updateStream(globalIdx, 'avgMonthly', parseFloat(e.target.value) || 0)}
                  className="w-full bg-raised border border-muted/30 rounded px-2 py-1 text-xs font-mono text-ice text-center focus:outline-none focus:border-signal"
                />
              </div>

              {/* Monthly revenue */}
              <div className="px-4 py-3 text-right">
                <div className="text-sm font-mono text-green">{fmt(monthly)}</div>
                <div className="text-[10px] font-mono text-muted">
                  {Math.round((stream.perChef ? chefs : viewers) * stream.penetration / 100).toLocaleString()} users
                </div>
              </div>

              {/* Annual revenue */}
              <div className="px-4 py-3 text-right">
                <div className="text-sm font-mono text-green font-semibold">{fmt(annual)}</div>
              </div>
            </div>
          )
        })}

        {/* Total row */}
        <div className="grid grid-cols-[1fr_100px_80px_100px_100px_100px] gap-0 bg-slate border-t border-raised">
          <div className="px-4 py-4 col-span-4">
            <div className="text-sm font-mono text-ice font-semibold uppercase tracking-wider">
              Total
              {activeCategory !== 'All' && <span className="text-muted ml-2 normal-case">({activeCategory} only)</span>}
            </div>
          </div>
          <div className="px-4 py-4 text-right">
            <div className="text-base font-mono text-green font-bold">{fmt(visible.reduce((s, r) => s + r.monthly, 0))}</div>
          </div>
          <div className="px-4 py-4 text-right">
            <div className="text-base font-mono text-green font-bold">{fmt(visible.reduce((s, r) => s + r.annual, 0))}</div>
          </div>
        </div>
      </div>

      {/* Assumptions panel */}
      <div className="bg-panel border border-raised rounded-xl p-6">
        <h2 className="text-sm font-mono text-mid uppercase tracking-wider mb-4">Assumptions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs font-mono text-muted">
          <div>Penetration = % of {'{viewers/chefs}'} that convert to that stream</div>
          <div>Avg/mo = average monthly ChefHub revenue per converted user</div>
          <div>Monthly revenue = base × penetration% × avg</div>
          <div>Annual = monthly × 12</div>
          <div className="col-span-2 mt-2 text-[11px]">
            Year {year + 1}: {chefs.toLocaleString()} chefs · {viewers.toLocaleString()} viewers
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-raised">
          <button
            onClick={() => setStreams(DEFAULT_STREAMS)}
            className="text-xs font-mono text-muted hover:text-amber transition-colors"
          >
            ↺ Reset to defaults
          </button>
        </div>
      </div>
    </main>
  )
}
