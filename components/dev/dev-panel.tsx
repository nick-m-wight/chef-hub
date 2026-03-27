"use client"

import { useState } from 'react'

type SeedType = 'videos' | 'merch' | 'partner_listings' | 'recipes'
type ClearType = SeedType | 'all'

// ─── Recruitment dev section ──────────────────────────────────────────────────

function RecruitmentSection() {
  const [appId, setAppId] = useState('')
  const [status, setStatus] = useState<Record<string, { ok: boolean; msg: string }>>({})

  async function call(type: string, id?: string) {
    const key = id ? `${type}_${id}` : type
    setStatus(s => ({ ...s, [key]: { ok: true, msg: 'Loading…' } }))
    try {
      const res = await fetch('/api/dev/recruitment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, id }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed')
      setStatus(s => ({ ...s, [key]: { ok: true, msg: data.message ?? 'Done' } }))
    } catch (err) {
      setStatus(s => ({ ...s, [key]: { ok: false, msg: err instanceof Error ? err.message : 'Error' } }))
    }
  }

  const inputClass = "w-full h-8 px-2.5 bg-bg border border-raised rounded-lg text-xs text-ice placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal font-mono"
  const labelClass = "block text-[10px] font-mono text-muted uppercase tracking-wider mb-1"

  function Msg({ k }: { k: string }) {
    const s = status[k]
    if (!s) return null
    return <span className={`text-xs font-mono ml-2 ${s.ok ? 'text-green' : 'text-red'}`}>{s.msg}</span>
  }

  return (
    <div className="bg-panel border border-signal/20 rounded-xl p-4 space-y-4">
      <p className="text-ice font-medium text-sm">Recruitment pipeline</p>
      <p className="text-muted text-xs -mt-2">
        Seed test applications and simulate external API webhooks. All scoring/calls/checks use dev stubs — no real API keys needed.
      </p>

      {/* Seed */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => call('seed')}
          className="px-3 py-1.5 bg-signal/10 text-signal border border-signal/30 rounded-lg text-xs font-sans hover:bg-signal/20 transition-colors"
        >
          + Seed 3 applicants
        </button>
        <Msg k="seed" />
      </div>

      {/* Per-application actions */}
      <div className="space-y-2">
        <label className={labelClass}>Application ID (from /admin/recruitment)</label>
        <input
          className={inputClass}
          value={appId}
          onChange={e => setAppId(e.target.value.trim())}
          placeholder="uuid…"
        />
        <div className="flex flex-wrap gap-2 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => call('simulate_call_complete', appId)}
              disabled={!appId}
              className="px-3 py-1.5 bg-amber/10 text-amber border border-amber/30 rounded-lg text-xs font-sans hover:bg-amber/20 transition-colors disabled:opacity-40"
            >
              Simulate call → qualified
            </button>
            <Msg k={`simulate_call_complete_${appId}`} />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => call('simulate_checkr_clear', appId)}
              disabled={!appId}
              className="px-3 py-1.5 bg-green/10 text-green border border-green/30 rounded-lg text-xs font-sans hover:bg-green/20 transition-colors disabled:opacity-40"
            >
              Simulate Checkr → clear
            </button>
            <Msg k={`simulate_checkr_clear_${appId}`} />
          </div>
        </div>
        <p className="text-muted text-[10px] font-mono pt-1">
          Scoring runs automatically on apply. Use Score button in /admin/recruitment/[id] to re-run dev score.
        </p>
      </div>

      {/* Clear */}
      <div className="flex items-center gap-3 pt-2 border-t border-raised">
        <button
          type="button"
          onClick={() => call('clear')}
          className="px-3 py-1.5 bg-red/10 text-red border border-red/30 rounded-lg text-xs font-sans hover:bg-red/20 transition-colors"
        >
          Clear all applications
        </button>
        <Msg k="clear" />
      </div>

      {/* Quick link */}
      <a
        href="/admin/recruitment"
        className="inline-block px-3 py-1.5 bg-raised border border-raised rounded-lg text-xs text-mid hover:text-ice hover:border-slate transition-colors font-mono"
      >
        /admin/recruitment →
      </a>
    </div>
  )
}

const CUISINE_OPTIONS = ['American','Italian','French','Thai','Japanese','Mexican','Indian','Mediterranean','Chinese','Korean']

function CreateChefSection() {
  const [form, setForm] = useState({
    display_name: 'Marco Rossi',
    username: 'marco-rossi',
    email: 'marco@dev.chefhub.local',
    password: 'devpassword123',
    tagline: 'Northern Italian cuisine, handmade pasta',
    location: 'Minneapolis, MN',
    base_rate: '150',
    cuisines: ['Italian', 'American'],
  })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [result, setResult] = useState<{ message: string; profileUrl?: string } | null>(null)

  function set(key: string, value: string) {
    setForm(f => ({ ...f, [key]: value }))
  }

  function toggleCuisine(c: string) {
    setForm(f => ({
      ...f,
      cuisines: f.cuisines.includes(c)
        ? f.cuisines.filter(x => x !== c)
        : [...f.cuisines, c],
    }))
  }

  async function handleCreate() {
    setStatus('loading')
    setResult(null)
    try {
      const res = await fetch('/api/dev/create-chef', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          base_rate: Math.round(parseFloat(form.base_rate) * 100),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : JSON.stringify(data.error))
      setStatus('success')
      setResult({ message: data.message, profileUrl: data.profileUrl })
    } catch (err) {
      setStatus('error')
      setResult({ message: err instanceof Error ? err.message : 'Failed' })
    }
  }

  const inputClass = "w-full h-8 px-2.5 bg-bg border border-raised rounded-lg text-xs text-ice placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
  const labelClass = "block text-[10px] font-mono text-muted uppercase tracking-wider mb-1"

  return (
    <div className="bg-panel border border-signal/20 rounded-xl p-4 space-y-4">
      <p className="text-ice font-medium text-sm">Create test chef</p>
      <p className="text-muted text-xs -mt-2">
        Bypasses Supabase Auth rate limits. Creates auth user + profile + chef row directly.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Display name</label>
          <input className={inputClass} value={form.display_name} onChange={e => set('display_name', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Username / slug</label>
          <input className={inputClass} value={form.username} onChange={e => set('username', e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))} />
        </div>
        <div>
          <label className={labelClass}>Email</label>
          <input className={inputClass} type="email" value={form.email} onChange={e => set('email', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Password</label>
          <input className={inputClass} value={form.password} onChange={e => set('password', e.target.value)} />
        </div>
        <div className="col-span-2">
          <label className={labelClass}>Tagline</label>
          <input className={inputClass} value={form.tagline} onChange={e => set('tagline', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Location</label>
          <input className={inputClass} value={form.location} onChange={e => set('location', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Base rate ($/hr)</label>
          <input className={inputClass} type="number" value={form.base_rate} onChange={e => set('base_rate', e.target.value)} />
        </div>
      </div>

      <div>
        <label className={labelClass}>Cuisines</label>
        <div className="flex flex-wrap gap-1.5">
          {CUISINE_OPTIONS.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => toggleCuisine(c)}
              className={`px-2 py-0.5 rounded text-[11px] font-mono border transition-colors ${
                form.cuisines.includes(c)
                  ? 'bg-signal/15 border-signal/40 text-signal'
                  : 'bg-raised border-raised text-muted hover:text-mid'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleCreate}
        disabled={status === 'loading'}
        className="w-full py-2 bg-signal text-white rounded-lg text-xs font-sans font-medium hover:bg-signal/90 transition-colors disabled:opacity-50"
      >
        {status === 'loading' ? 'Creating…' : 'Create chef account'}
      </button>

      {result && (
        <div className={`p-3 rounded-lg text-xs space-y-1 ${status === 'success' ? 'bg-green/10 border border-green/25' : 'bg-red/10 border border-red/25'}`}>
          <p className={status === 'success' ? 'text-green' : 'text-red'}>{result.message}</p>
          {result.profileUrl && (
            <a href={result.profileUrl} className="text-signal hover:underline block">
              View profile → {result.profileUrl}
            </a>
          )}
        </div>
      )}
    </div>
  )
}

interface TableState {
  status: 'idle' | 'loading' | 'success' | 'error'
  message: string
}

const TABLES: { type: SeedType; label: string; description: string }[] = [
  { type: 'videos',           label: 'Videos',           description: '4 test videos (free + paid tiers, Mux test stream)' },
  { type: 'merch',            label: 'Chef Merch',        description: '3 items: 1 POD apron, 1 POD mug, 1 external cookbook' },
  { type: 'partner_listings', label: 'Partner Listings',  description: '4 active listings: Made In, Hedley & Bennett, Wüsthof, Diaspora Co.' },
  { type: 'recipes',          label: 'Recipes',           description: '2 recipes: 1 free (Cacio e Pepe), 1 subscriber-only (Thai Curry)' },
]

function useTableState() {
  const [states, setStates] = useState<Record<string, TableState>>({})

  function setLoading(type: string) {
    setStates(s => ({ ...s, [type]: { status: 'loading', message: '' } }))
  }
  function setSuccess(type: string, message: string) {
    setStates(s => ({ ...s, [type]: { status: 'success', message } }))
  }
  function setError(type: string, message: string) {
    setStates(s => ({ ...s, [type]: { status: 'error', message } }))
  }
  function get(type: string): TableState {
    return states[type] ?? { status: 'idle', message: '' }
  }

  return { setLoading, setSuccess, setError, get }
}

async function callApi(path: string, type: string) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'Request failed')
  return data.message as string
}

export function DevPanel() {
  const seed  = useTableState()
  const clear = useTableState()

  async function handleSeed(type: SeedType) {
    seed.setLoading(type)
    try {
      const msg = await callApi('/api/dev/seed', type)
      seed.setSuccess(type, msg)
    } catch (err) {
      seed.setError(type, err instanceof Error ? err.message : 'Failed')
    }
  }

  async function handleClear(type: ClearType) {
    clear.setLoading(type)
    try {
      const msg = await callApi('/api/dev/clear', type)
      clear.setSuccess(type, msg)
    } catch (err) {
      clear.setError(type, err instanceof Error ? err.message : 'Failed')
    }
  }

  function StatusBadge({ state }: { state: TableState }) {
    if (state.status === 'idle') return null
    if (state.status === 'loading') return (
      <span className="text-xs text-mid animate-pulse">Loading…</span>
    )
    if (state.status === 'success') return (
      <span className="text-xs text-green">{state.message}</span>
    )
    return <span className="text-xs text-red">{state.message}</span>
  }

  return (
    <div className="min-h-screen bg-bg p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber/10 border border-amber/30 text-amber text-xs font-mono mb-4">
            DEV ONLY — not visible in production
          </div>
          <h1 className="text-3xl font-serif font-bold text-ice">Dev Seed Panel</h1>
          <p className="text-mid text-sm mt-1">Add and remove test data from the database.</p>
        </div>

        {/* Setup */}
        <div className="space-y-2">
          <p className="text-xs font-mono text-muted uppercase tracking-wider">Setup (do this first)</p>
          <CreateChefSection />
        </div>

        {/* Per-table controls */}
        <div className="space-y-3">
          {TABLES.map(({ type, label, description }) => (
            <div key={type} className="bg-panel border border-raised rounded-xl p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-ice font-medium text-sm">{label}</p>
                  <p className="text-muted text-xs mt-0.5">{description}</p>
                  <div className="flex gap-3 mt-1 h-4">
                    <StatusBadge state={seed.get(type)} />
                    <StatusBadge state={clear.get(type)} />
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleSeed(type)}
                    disabled={seed.get(type).status === 'loading'}
                    className="px-3 py-1.5 bg-signal/10 text-signal border border-signal/30 rounded-lg text-xs font-sans hover:bg-signal/20 transition-colors disabled:opacity-50"
                  >
                    + Seed
                  </button>
                  <button
                    onClick={() => handleClear(type)}
                    disabled={clear.get(type).status === 'loading'}
                    className="px-3 py-1.5 bg-red/10 text-red border border-red/30 rounded-lg text-xs font-sans hover:bg-red/20 transition-colors disabled:opacity-50"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Clear all */}
        <div className="bg-panel border border-red/20 rounded-xl p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-ice font-medium text-sm">Clear everything</p>
              <p className="text-muted text-xs mt-0.5">Removes all videos, merch, partner listings, and recipes.</p>
              <div className="mt-1 h-4">
                <StatusBadge state={clear.get('all')} />
              </div>
            </div>
            <button
              onClick={() => handleClear('all')}
              disabled={clear.get('all').status === 'loading'}
              className="px-4 py-2 bg-red/10 text-red border border-red/30 rounded-lg text-sm font-sans hover:bg-red/20 transition-colors disabled:opacity-50"
            >
              Clear all
            </button>
          </div>
        </div>

        {/* Recruitment */}
        <div className="space-y-2">
          <p className="text-xs font-mono text-muted uppercase tracking-wider">Recruitment</p>
          <RecruitmentSection />
        </div>

        {/* Quick links */}
        <div className="space-y-2">
          <p className="text-xs font-mono text-muted uppercase tracking-wider">Quick links</p>
          <div className="flex flex-wrap gap-2">
            {[
              { href: '/shop',   label: '/shop' },
              { href: '/watch',  label: '/watch' },
              { href: '/studio', label: '/studio' },
            ].map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="px-3 py-1.5 bg-raised border border-raised rounded-lg text-xs text-mid hover:text-ice hover:border-slate transition-colors font-mono"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
