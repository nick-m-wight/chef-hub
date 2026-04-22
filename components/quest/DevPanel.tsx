'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

async function simulateCheckrClear(id: string): Promise<string> {
  const res = await fetch('/api/dev/recruitment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'simulate_checkr_clear', id }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'Failed')
  return data.message ?? 'Done'
}

type Category = 'all' | 'knife' | 'cookware' | 'tool' | 'appliance' | 'apron' | 'seasonal'

const CATEGORIES: { key: Category; label: string; icon: string }[] = [
  { key: 'all',       label: 'All',       icon: '🎒' },
  { key: 'knife',     label: 'Knives',    icon: '🔪' },
  { key: 'cookware',  label: 'Cookware',  icon: '🍳' },
  { key: 'tool',      label: 'Tools',     icon: '🥄' },
  { key: 'appliance', label: 'Appliances',icon: '⚙️' },
  { key: 'apron',     label: 'Aprons',    icon: '🥼' },
  { key: 'seasonal',  label: 'Seasonal',  icon: '✨' },
]

export function DevPanel() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [levelInput, setLevelInput] = useState('5')
  const [status, setStatus] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [appId, setAppId] = useState('')
  const [recruitStatus, setRecruitStatus] = useState<string | null>(null)

  const call = async (action: string, extra?: object) => {
    setBusy(true)
    setStatus(null)
    try {
      const res = await fetch('/api/dev/quest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra }),
      })
      const data = await res.json()
      if (!res.ok) {
        setStatus(`Error: ${data.error}`)
      } else {
        const msg = action === 'grant_items'
          ? `Granted ${data.granted} item${data.granted !== 1 ? 's' : ''}`
          : action === 'set_level'
          ? `Set to Level ${data.level} (${data.xp?.toLocaleString()} XP)`
          : 'Done'
        setStatus(msg)
        router.refresh()
      }
    } catch {
      setStatus('Network error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 font-mono text-xs">
      {/* Toggle */}
      <button
        onClick={() => setOpen(o => !o)}
        className="px-3 py-1.5 rounded-lg bg-raised border border-muted/40 text-muted hover:text-ice hover:border-muted/60 transition-colors"
      >
        ⚙ DEV
      </button>

      {/* Panel */}
      {open && (
        <div className="absolute bottom-9 left-0 w-72 bg-deep border border-raised/80 rounded-xl shadow-2xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-raised bg-panel flex items-center justify-between">
            <span className="text-quest-gold font-semibold tracking-widest uppercase text-[11px]">Quest Dev Panel</span>
            <button onClick={() => setOpen(false)} className="text-muted hover:text-ice">✕</button>
          </div>

          <div className="p-4 space-y-5">

            {/* Set Level */}
            <div className="space-y-2">
              <p className="text-muted uppercase tracking-widest text-[10px]">Jump to Level</p>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={levelInput}
                  onChange={e => setLevelInput(e.target.value)}
                  className="w-16 px-2 py-1 rounded-lg bg-raised border border-raised/80 text-ice text-xs focus:outline-none focus:ring-1 focus:ring-quest-gold/50"
                />
                <input
                  type="range"
                  min={1}
                  max={60}
                  value={levelInput}
                  onChange={e => setLevelInput(e.target.value)}
                  className="flex-1 accent-quest-gold"
                />
              </div>
              <button
                onClick={() => call('set_level', { level: parseInt(levelInput, 10) })}
                disabled={busy}
                className="w-full py-1.5 rounded-lg bg-quest-gold/15 border border-quest-gold/30 text-quest-gold hover:bg-quest-gold/25 transition-colors disabled:opacity-40"
              >
                Set Level {levelInput}
              </button>
            </div>

            {/* Grant Items */}
            <div className="space-y-2">
              <p className="text-muted uppercase tracking-widest text-[10px]">Grant Items</p>
              <div className="grid grid-cols-2 gap-1.5">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.key}
                    onClick={() => call('grant_items', { category: cat.key })}
                    disabled={busy}
                    className={cn(
                      'py-1.5 px-2 rounded-lg border transition-colors disabled:opacity-40 text-left flex items-center gap-1.5',
                      cat.key === 'all'
                        ? 'bg-green/10 border-green/25 text-green col-span-2'
                        : 'bg-raised border-raised/80 text-mid hover:text-ice hover:border-muted/60'
                    )}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Reset */}
            <div className="space-y-1.5">
              <p className="text-muted uppercase tracking-widest text-[10px]">Reset</p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => call('clear_equipment')}
                  disabled={busy}
                  className="py-1.5 px-2 rounded-lg bg-raised border border-raised/80 text-mid hover:text-ice transition-colors disabled:opacity-40"
                >
                  Clear Equipment
                </button>
                <button
                  onClick={() => call('clear_inventory')}
                  disabled={busy}
                  className="py-1.5 px-2 rounded-lg bg-raised border border-raised/80 text-mid hover:text-ice transition-colors disabled:opacity-40"
                >
                  Clear Inventory
                </button>
                <button
                  onClick={() => { if (confirm('Full reset: wipe XP, inventory, equipment, quest progress?')) call('full_reset') }}
                  disabled={busy}
                  className="col-span-2 py-1.5 px-2 rounded-lg bg-red/10 border border-red/25 text-red hover:bg-red/15 transition-colors disabled:opacity-40"
                >
                  Full Reset
                </button>
              </div>
            </div>

            {/* Status */}
            {status && (
              <div className={cn(
                'px-3 py-2 rounded-lg text-xs border',
                status.startsWith('Error')
                  ? 'bg-red/10 border-red/25 text-red'
                  : 'bg-green/10 border-green/25 text-green'
              )}>
                {status}
              </div>
            )}

            {/* Recruitment */}
            <div className="space-y-2 border-t border-raised pt-4">
              <p className="text-muted uppercase tracking-widest text-[10px]">Recruitment</p>
              <input
                type="text"
                placeholder="Application ID"
                value={appId}
                onChange={e => setAppId(e.target.value)}
                className="w-full px-2 py-1 rounded-lg bg-raised border border-raised/80 text-ice text-xs focus:outline-none focus:ring-1 focus:ring-signal/50 placeholder:text-muted"
              />
              <button
                onClick={async () => {
                  if (!appId.trim()) { setRecruitStatus('Error: paste an application ID'); return }
                  setRecruitStatus(null)
                  try {
                    const msg = await simulateCheckrClear(appId.trim())
                    setRecruitStatus(msg)
                    router.refresh()
                  } catch (e) {
                    setRecruitStatus(`Error: ${e instanceof Error ? e.message : 'failed'}`)
                  }
                }}
                className="w-full py-1.5 px-2 rounded-lg bg-signal/15 border border-signal/30 text-signal hover:bg-signal/25 transition-colors text-xs"
              >
                Simulate Background Check Clear
              </button>
              {recruitStatus && (
                <div className={cn(
                  'px-3 py-2 rounded-lg text-xs border',
                  recruitStatus.startsWith('Error')
                    ? 'bg-red/10 border-red/25 text-red'
                    : 'bg-green/10 border-green/25 text-green'
                )}>
                  {recruitStatus}
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  )
}
