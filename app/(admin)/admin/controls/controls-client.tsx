'use client'

import { useState, useMemo } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'

// ── Geography ─────────────────────────────────────────────────────────────────
interface GeoArea {
  id:         string
  name:       string
  zips:       string        // display only
  households: number        // editable
  affinity:   number        // 0.5–1.5 — relative foodie/income density multiplier
  enabled:    boolean
}

const DEFAULT_AREAS: GeoArea[] = [
  { id: 'mpls-core',    name: 'Minneapolis Core',          zips: '55401–55408',       households: 95000,  affinity: 1.4, enabled: true  },
  { id: 'mpls-ne-se',   name: 'Minneapolis NE / SE',       zips: '55413–55416',       households: 55000,  affinity: 1.3, enabled: true  },
  { id: 'stp-core',     name: 'St. Paul Core',             zips: '55101–55107',       households: 72000,  affinity: 1.2, enabled: true  },
  { id: 'stp-east',     name: 'St. Paul East',             zips: '55109–55119',       households: 46000,  affinity: 1.0, enabled: true  },
  { id: 'inner-ring',   name: 'Inner Ring (SLP / Edina)',  zips: '55410, 55424, 55423', households: 62000, affinity: 1.3, enabled: true  },
  { id: 'south-subs',   name: 'South Suburbs',             zips: 'Bloomington / Eagan / Burnsville', households: 78000, affinity: 1.0, enabled: true },
  { id: 'west-subs',    name: 'West Suburbs',              zips: 'Plymouth / Minnetonka / Eden Prairie', households: 88000, affinity: 1.1, enabled: true },
  { id: 'north-subs',   name: 'North Suburbs',             zips: 'Brooklyn Park / Maple Grove', households: 58000, affinity: 0.9, enabled: false },
  { id: 'east-subs',    name: 'East Suburbs',              zips: 'Woodbury / Maplewood',        households: 57000, affinity: 1.0, enabled: false },
  { id: 'far-south',    name: 'Far South',                 zips: 'Apple Valley / Lakeville',    households: 48000, affinity: 0.9, enabled: false },
]

// ── Base projections (Year 1–5) ───────────────────────────────────────────────
const BASE_CHEFS   = [80,  300,  750,  1500, 3000]
const BASE_VIEWERS = [5000, 25000, 80000, 200000, 450000]

// Default year-by-year capture rates when driving from TAM (as % of SAM)
const DEFAULT_VIEWER_CAPTURE = [1.5, 5, 14, 30, 55]   // % of SAM viewers
const DEFAULT_CHEF_CAPTURE   = [3,   9, 20, 42, 70]   // % of SAM chefs

// ── Revenue streams ───────────────────────────────────────────────────────────
interface StreamConfig {
  label:       string
  category:    string
  pct:         number
  rate:        number
  penetration: number
  avgMonthly:  number
  perChef:     boolean
  description: string
}

const DEFAULT_STREAMS: StreamConfig[] = [
  { label: 'ChefHub Premium',   category: 'Subscriptions', pct: 100, rate: 100, penetration: 8,  avgMonthly: 11,       perChef: false, description: '$9–$13/mo platform subscription' },
  { label: 'Chef Channel Subs', category: 'Subscriptions', pct: 30,  rate: 30,  penetration: 12, avgMonthly: 7,        perChef: false, description: '30% of $5–$9/mo per chef channel sub' },
  { label: 'Live Tips',         category: 'Live',          pct: 12,  rate: 12,  penetration: 5,  avgMonthly: 15,       perChef: false, description: '12% platform fee on tips' },
  { label: 'In-Home Bookings',  category: 'Experiences',   pct: 18,  rate: 18,  penetration: 2,  avgMonthly: 300,      perChef: false, description: '15–20% booking fee per dinner' },
  { label: 'Popup Tickets',     category: 'Experiences',   pct: 7,   rate: 7,   penetration: 3,  avgMonthly: 45,       perChef: false, description: '6–8% of popup ticket revenue' },
  { label: 'Class Tickets',     category: 'Experiences',   pct: 10,  rate: 10,  penetration: 4,  avgMonthly: 30,       perChef: false, description: '8–12% of class ticket revenue' },
  { label: 'Chef Merch (POD)',  category: 'Commerce',      pct: 15,  rate: 15,  penetration: 3,  avgMonthly: 40,       perChef: false, description: '15% of Printful POD merch sales' },
  { label: 'Cook-Along Kits',   category: 'Commerce',      pct: 100, rate: 100, penetration: 4,  avgMonthly: 5.09,     perChef: false, description: '$5.09 net per kit order' },
  { label: 'Restream Add-on',   category: 'Add-ons',       pct: 100, rate: 100, penetration: 15, avgMonthly: 59,       perChef: true,  description: 'Avg $49–$69/mo per chef, net ~$10–$30' },
  { label: 'Smart Scale Sales', category: 'Commerce',      pct: 100, rate: 100, penetration: 2,  avgMonthly: 54 / 12,  perChef: false, description: '$54 gross margin per unit (~$4.50/mo amortized)' },
]

const CATEGORIES = ['All', 'Subscriptions', 'Live', 'Experiences', 'Commerce', 'Add-ons']

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000)     return `$${(n / 1_000).toFixed(1)}K`
  return `$${n.toFixed(0)}`
}

function fmtNum(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`
  return n.toFixed(0)
}

function fmtPct(n: number) { return `${n.toFixed(1)}%` }

function affinityColor(a: number) {
  if (a >= 1.3) return 'text-green bg-green/10 border-green/30'
  if (a >= 1.1) return 'text-signal bg-signal/10 border-signal/30'
  if (a >= 0.95) return 'text-mid bg-raised border-raised'
  return 'text-amber bg-amber/10 border-amber/30'
}

// ── Main component ────────────────────────────────────────────────────────────
export default function ControlsClient() {
  const [year, setYear]             = useState(0)
  const [streams, setStreams]       = useState<StreamConfig[]>(DEFAULT_STREAMS)
  const [activeCategory, setActiveCategory] = useState('All')

  // TAM state
  const [areas, setAreas]           = useState<GeoArea[]>(DEFAULT_AREAS)
  const [viewerRate, setViewerRate] = useState(18)    // % of households that are potential viewers
  const [chefRate, setChefRate]     = useState(0.35)  // % of households that are potential chefs
  const [samPct, setSamPct]         = useState(40)    // % of TAM that is realistically serviceable
  const [useTam, setUseTam]         = useState(false)
  const [viewerCapture, setViewerCapture] = useState<number[]>([...DEFAULT_VIEWER_CAPTURE])
  const [chefCapture, setChefCapture]     = useState<number[]>([...DEFAULT_CHEF_CAPTURE])
  const [tamOpen, setTamOpen]       = useState(true)

  // TAM calculations
  const tam = useMemo(() => {
    const enabledAreas = areas.filter(a => a.enabled)
    const totalHH = enabledAreas.reduce((s, a) => s + a.households, 0)
    const weightedHH = enabledAreas.reduce((s, a) => s + a.households * a.affinity, 0)
    const tamViewers = Math.round(weightedHH * (viewerRate / 100))
    const tamChefs   = Math.round(weightedHH * (chefRate  / 100))
    const samViewers = Math.round(tamViewers * (samPct / 100))
    const samChefs   = Math.round(tamChefs   * (samPct / 100))
    return { totalHH, tamViewers, tamChefs, samViewers, samChefs }
  }, [areas, viewerRate, chefRate, samPct])

  // Effective year counts (TAM-driven or manual)
  const effectiveViewers = useTam
    ? viewerCapture.map(c => Math.round(tam.samViewers * c / 100))
    : BASE_VIEWERS
  const effectiveChefs = useTam
    ? chefCapture.map(c => Math.round(tam.samChefs * c / 100))
    : BASE_CHEFS

  const chefs   = effectiveChefs[year]
  const viewers = effectiveViewers[year]

  function updateStream(i: number, field: keyof StreamConfig, val: number) {
    setStreams(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: val } : s))
  }

  function toggleArea(id: string) {
    setAreas(prev => prev.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a))
  }

  function updateAreaHH(id: string, val: number) {
    setAreas(prev => prev.map(a => a.id === id ? { ...a, households: val } : a))
  }

  const revenue = useMemo(() => {
    return streams.map(s => {
      const base      = s.perChef ? chefs : viewers
      const converted = base * (s.penetration / 100)
      const monthly   = converted * s.avgMonthly * (s.rate / 100)
      const annual    = monthly * 12
      return { stream: s, monthly, annual }
    })
  }, [streams, chefs, viewers])

  const totalMonthly = revenue.reduce((sum, r) => sum + r.monthly, 0)
  const totalAnnual  = revenue.reduce((sum, r) => sum + r.annual, 0)
  const visible = activeCategory === 'All' ? revenue : revenue.filter(r => r.stream.category === activeCategory)
  const revenuePerChef   = chefs   > 0 ? totalAnnual / chefs   : 0
  const revenuePerViewer = viewers > 0 ? totalAnnual / viewers : 0

  // TAM headroom warnings
  const viewerOverTam = useTam && viewers > tam.tamViewers
  const chefOverTam   = useTam && chefs   > tam.tamChefs

  return (
    <main className="p-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Business Controls</h1>
        <p className="text-mid text-sm mt-1">Financial projection model — UI only, not persisted</p>
      </div>

      {/* ── TAM / Market Size ─────────────────────────────────────────────── */}
      <div className="bg-panel border border-raised rounded-xl mb-8 overflow-hidden">
        <button
          onClick={() => setTamOpen(v => !v)}
          className="w-full flex items-center justify-between px-6 py-4 hover:bg-raised/40 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="text-base font-serif font-bold text-ice">Market Size (TAM / SAM)</span>
            <span className="text-xs font-mono text-muted">Twin Cities MSA</span>
          </div>
          {tamOpen ? <ChevronUp className="w-4 h-4 text-mid" /> : <ChevronDown className="w-4 h-4 text-mid" />}
        </button>

        {tamOpen && (
          <div className="px-6 pb-6 border-t border-raised">

            {/* Summary cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 py-5">
              {[
                { label: 'TAM Viewers',  value: fmtNum(tam.tamViewers), sub: 'total addressable', color: 'text-sky' },
                { label: 'SAM Viewers',  value: fmtNum(tam.samViewers), sub: `${samPct}% of TAM`,  color: 'text-signal' },
                { label: 'TAM Chefs',    value: fmtNum(tam.tamChefs),   sub: 'total addressable', color: 'text-sky' },
                { label: 'SAM Chefs',    value: fmtNum(tam.samChefs),   sub: `${samPct}% of TAM`,  color: 'text-signal' },
              ].map(({ label, value, sub, color }) => (
                <div key={label} className="bg-deep border border-raised rounded-xl p-4">
                  <div className="text-xs font-mono text-muted uppercase tracking-wider mb-1">{label}</div>
                  <div className={cn('text-2xl font-serif font-bold', color)}>{value}</div>
                  <div className="text-xs font-mono text-muted mt-0.5">{sub}</div>
                </div>
              ))}
            </div>

            {/* Rate + SAM sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6 p-4 bg-deep rounded-xl border border-raised">
              {[
                { label: 'Viewer rate', value: viewerRate, set: setViewerRate, min: 1,   max: 40,  step: 0.5, suffix: '% of households', help: 'Households likely to subscribe to cooking content' },
                { label: 'Chef rate',   value: chefRate,   set: setChefRate,   min: 0.1, max: 2,   step: 0.05, suffix: '% of households', help: 'Culinary professionals in the area' },
                { label: 'SAM',         value: samPct,     set: setSamPct,     min: 5,   max: 100, step: 1, suffix: '% of TAM',          help: 'Realistic serviceable portion of the market' },
              ].map(({ label, value, set, min, max, step, suffix, help }) => (
                <div key={label}>
                  <div className="flex items-baseline justify-between mb-1">
                    <span className="text-xs font-mono text-mid uppercase tracking-wider">{label}</span>
                    <span className="text-sm font-mono text-ice font-bold">{value}{suffix.startsWith('%') ? '' : ''} <span className="text-muted text-xs font-normal">{suffix}</span></span>
                  </div>
                  <input
                    type="range" min={min} max={max} step={step}
                    value={value}
                    onChange={e => set(parseFloat(e.target.value))}
                    className="w-full accent-signal"
                  />
                  <div className="text-xs text-muted font-mono mt-1">{help}</div>
                </div>
              ))}
            </div>

            {/* Total households context */}
            <div className="mb-4 text-sm font-mono text-mid">
              {areas.filter(a => a.enabled).length} of {areas.length} areas selected ·{' '}
              <span className="text-ice">{fmtNum(tam.totalHH)}</span> households in scope
            </div>

            {/* Area grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {areas.map(area => (
                <div
                  key={area.id}
                  className={cn(
                    'rounded-xl border p-4 transition-all',
                    area.enabled
                      ? 'border-signal/40 bg-signal/5'
                      : 'border-raised bg-deep opacity-60'
                  )}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-ice truncate">{area.name}</p>
                      <p className="text-xs font-mono text-muted truncate">{area.zips}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={cn('text-xs font-mono border rounded px-1.5 py-0.5', affinityColor(area.affinity))}>
                        ×{area.affinity.toFixed(1)}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleArea(area.id)}
                        className={cn(
                          'w-9 h-5 rounded-full transition-colors shrink-0',
                          area.enabled ? 'bg-signal' : 'bg-muted'
                        )}
                      >
                        <div className={cn(
                          'w-3.5 h-3.5 rounded-full bg-white mx-auto transition-transform',
                          area.enabled ? 'translate-x-2' : '-translate-x-2'
                        )} />
                      </button>
                    </div>
                  </div>

                  {/* Household input */}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs font-mono text-muted">HH:</span>
                    <input
                      type="number"
                      min={1000}
                      step={1000}
                      value={area.households}
                      disabled={!area.enabled}
                      onChange={e => updateAreaHH(area.id, parseInt(e.target.value) || area.households)}
                      className="flex-1 bg-raised border border-muted/30 rounded px-2 py-1 text-xs font-mono text-ice text-right focus:outline-none focus:border-signal disabled:opacity-40"
                    />
                    <span className="text-xs font-mono text-muted shrink-0">
                      ~{fmtNum(Math.round(area.households * area.affinity * viewerRate / 100))} viewers
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Reset areas */}
            <div className="mt-4 flex items-center gap-4">
              <button
                onClick={() => setAreas(DEFAULT_AREAS)}
                className="text-xs font-mono text-muted hover:text-amber transition-colors"
              >
                ↺ Reset areas
              </button>
              <button
                onClick={() => setAreas(prev => prev.map(a => ({ ...a, enabled: true })))}
                className="text-xs font-mono text-muted hover:text-signal transition-colors"
              >
                Select all
              </button>
              <button
                onClick={() => setAreas(prev => prev.map(a => ({ ...a, enabled: false })))}
                className="text-xs font-mono text-muted hover:text-mid transition-colors"
              >
                Deselect all
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Year selector ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono text-muted uppercase tracking-wider">Projections</span>
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <span className="text-xs font-mono text-mid">Drive from TAM</span>
          <button
            type="button"
            onClick={() => setUseTam(v => !v)}
            className={cn('w-9 h-5 rounded-full transition-colors', useTam ? 'bg-signal' : 'bg-muted')}
          >
            <div className={cn('w-3.5 h-3.5 rounded-full bg-white mx-auto transition-transform', useTam ? 'translate-x-2' : '-translate-x-2')} />
          </button>
        </label>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
        {effectiveChefs.map((_, i) => {
          const v = effectiveViewers[i]
          const c = effectiveChefs[i]
          const vOverTam = useTam && v > tam.tamViewers
          const cOverTam = useTam && c > tam.tamChefs
          return (
            <button
              key={i}
              onClick={() => setYear(i)}
              className={cn(
                'rounded-xl border p-4 text-left transition-all',
                year === i ? 'border-signal bg-signal/10 text-ice' : 'border-raised bg-panel text-mid hover:border-slate hover:text-ice'
              )}
            >
              <div className="text-xs font-mono uppercase tracking-wider mb-1.5">Year {i + 1}</div>

              {/* Chef count — editable if TAM mode */}
              {useTam ? (
                <div className="mb-1">
                  <div className="text-xs font-mono text-muted mb-0.5">chef capture %</div>
                  <input
                    type="number" min={0} max={100} step={0.5}
                    value={chefCapture[i]}
                    onClick={e => e.stopPropagation()}
                    onChange={e => setChefCapture(prev => prev.map((v2, j) => j === i ? parseFloat(e.target.value) || 0 : v2))}
                    className="w-full bg-raised border border-muted/30 rounded px-1.5 py-0.5 text-xs font-mono text-ice text-center focus:outline-none focus:border-signal"
                  />
                </div>
              ) : null}
              <div className={cn('font-serif text-lg font-bold', cOverTam && 'text-amber')}>{c.toLocaleString()}</div>
              <div className="text-sm font-mono text-muted">{cOverTam ? '⚠ exceeds TAM' : 'chefs'}</div>

              {/* Viewer count */}
              {useTam ? (
                <div className="mt-2 mb-1">
                  <div className="text-xs font-mono text-muted mb-0.5">viewer capture %</div>
                  <input
                    type="number" min={0} max={100} step={0.5}
                    value={viewerCapture[i]}
                    onClick={e => e.stopPropagation()}
                    onChange={e => setViewerCapture(prev => prev.map((v2, j) => j === i ? parseFloat(e.target.value) || 0 : v2))}
                    className="w-full bg-raised border border-muted/30 rounded px-1.5 py-0.5 text-xs font-mono text-ice text-center focus:outline-none focus:border-signal"
                  />
                </div>
              ) : null}
              <div className={cn('font-serif text-sm mt-1', vOverTam && 'text-amber')}>{(v / 1000).toFixed(0)}K</div>
              <div className="text-sm font-mono text-muted">{vOverTam ? '⚠ exceeds TAM' : 'viewers'}</div>
            </button>
          )
        })}
      </div>

      {(viewerOverTam || chefOverTam) && (
        <div className="mb-6 p-3 bg-amber/10 border border-amber/30 rounded-lg text-amber text-sm font-mono">
          ⚠ Year {year + 1} projections exceed TAM for{' '}
          {[viewerOverTam && 'viewers', chefOverTam && 'chefs'].filter(Boolean).join(' and ')}.
          Expand the service area or reduce capture rates.
        </div>
      )}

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
              activeCategory === cat ? 'bg-signal text-white' : 'bg-raised text-mid hover:text-ice'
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
            <div key={h} className="px-4 py-3 text-sm font-mono text-muted uppercase tracking-wider">{h}</div>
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
              <div className="px-4 py-3">
                <div className="text-base text-ice font-medium">{stream.label}</div>
                <div className="text-sm text-muted font-mono mt-0.5">{stream.description}</div>
              </div>

              <div className="px-3 py-2">
                <input
                  type="range" min={0} max={50} step={0.5}
                  value={stream.penetration}
                  onChange={e => updateStream(globalIdx, 'penetration', parseFloat(e.target.value))}
                  className="w-full accent-signal"
                />
                <div className="text-xs font-mono text-mid text-center mt-0.5">{fmtPct(stream.penetration)}</div>
              </div>

              <div className="px-3 py-2 text-center">
                <div className="text-sm font-mono text-signal">{stream.rate}%</div>
              </div>

              <div className="px-3 py-2">
                <input
                  type="number" min={0} step={0.5}
                  value={stream.avgMonthly}
                  onChange={e => updateStream(globalIdx, 'avgMonthly', parseFloat(e.target.value) || 0)}
                  className="w-full bg-raised border border-muted/30 rounded px-2 py-1 text-xs font-mono text-ice text-center focus:outline-none focus:border-signal"
                />
              </div>

              <div className="px-4 py-3 text-right">
                <div className="text-sm font-mono text-green">{fmt(monthly)}</div>
                <div className="text-xs font-mono text-muted">
                  {Math.round((stream.perChef ? chefs : viewers) * stream.penetration / 100).toLocaleString()} users
                </div>
              </div>

              <div className="px-4 py-3 text-right">
                <div className="text-sm font-mono text-green font-semibold">{fmt(annual)}</div>
              </div>
            </div>
          )
        })}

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

      {/* Assumptions */}
      <div className="bg-panel border border-raised rounded-xl p-6">
        <h2 className="text-sm font-mono text-mid uppercase tracking-wider mb-4">Assumptions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs font-mono text-muted">
          <div>Penetration = % of {'{viewers/chefs}'} that convert to that stream</div>
          <div>Avg/mo = average monthly ChefHub revenue per converted user</div>
          <div>Monthly = base × penetration% × avg</div>
          <div>Annual = monthly × 12</div>
          <div>Affinity ×multiplier = relative foodie/income density vs metro avg</div>
          <div>Viewer rate = households likely to subscribe to cooking content</div>
          <div className="col-span-2 mt-2 text-sm text-mid">
            Year {year + 1}: {chefs.toLocaleString()} chefs · {viewers.toLocaleString()} viewers
            {useTam && <span className="text-signal ml-2">(TAM-driven)</span>}
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-raised flex gap-6">
          <button onClick={() => setStreams(DEFAULT_STREAMS)} className="text-xs font-mono text-muted hover:text-amber transition-colors">
            ↺ Reset streams
          </button>
          <button onClick={() => { setAreas(DEFAULT_AREAS); setViewerRate(18); setChefRate(0.35); setSamPct(40); setViewerCapture([...DEFAULT_VIEWER_CAPTURE]); setChefCapture([...DEFAULT_CHEF_CAPTURE]) }} className="text-xs font-mono text-muted hover:text-amber transition-colors">
            ↺ Reset TAM
          </button>
        </div>
      </div>
    </main>
  )
}
