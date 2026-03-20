'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { UtensilsCrossed } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TodayData {
  profile: { daily_points_budget: number } | null
  pointsUsed: number
  logs: { id: string; food_name: string | null; points: number; meal_type: string }[]
}

export function TodaySummary() {
  const [data, setData] = useState<TodayData | null>(null)

  useEffect(() => {
    fetch(`/api/transform/today?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setData({ profile: d.profile, pointsUsed: d.pointsUsed, logs: d.logs }))
      .catch(() => {})
  }, [])

  if (!data || !data.profile) return (
    <div className="bg-panel border border-raised rounded-2xl p-6 mb-6 animate-pulse h-36" />
  )

  const budget = data.profile.daily_points_budget
  const used = data.pointsUsed
  const remaining = budget - used
  const pct = Math.min(100, Math.round((used / budget) * 100))

  return (
    <div className="bg-panel border border-raised rounded-2xl p-6 mb-6">
      <p className="text-xs font-mono text-muted uppercase tracking-wider mb-4">Today&apos;s points</p>
      <div className="flex items-end gap-4 mb-4">
        <div>
          <p className="text-5xl font-serif font-bold text-ice">{used}</p>
          <p className="text-xs text-muted mt-1">used</p>
        </div>
        <div className="text-muted font-mono text-2xl mb-2">/</div>
        <div>
          <p className="text-3xl font-serif font-bold text-mid">{budget}</p>
          <p className="text-xs text-muted mt-1">budget</p>
        </div>
        <div className="ml-auto text-right">
          <p className={`text-2xl font-serif font-bold ${remaining >= 0 ? 'text-green' : 'text-red'}`}>
            {remaining >= 0 ? remaining : 0}
          </p>
          <p className="text-xs text-muted mt-1">remaining</p>
        </div>
      </div>

      <div className="h-3 rounded-full bg-raised overflow-hidden mb-2">
        <div
          className={`h-full rounded-full transition-all ${pct >= 100 ? 'bg-red' : pct >= 80 ? 'bg-amber' : 'bg-signal'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-muted">{pct}% of daily budget used</p>

      {data.logs.length > 0 && (
        <div className="mt-4 pt-4 border-t border-raised space-y-1.5">
          {data.logs.slice(0, 4).map((log, i) => (
            <div key={i} className="flex items-center justify-between">
              <span className="text-xs text-mid truncate flex-1 mr-4">{log.food_name ?? 'Recipe'}</span>
              <span className="text-xs font-mono text-ice shrink-0">{log.points} pts</span>
            </div>
          ))}
          {data.logs.length > 4 && (
            <p className="text-xs text-muted">+{data.logs.length - 4} more</p>
          )}
        </div>
      )}

      <Link
        href="/transform/log"
        className={cn(
          'mt-4 flex items-center justify-center gap-2 w-full py-2 rounded-lg text-sm font-sans transition-colors',
          'bg-signal text-white hover:bg-signal/90'
        )}
      >
        <UtensilsCrossed className="w-4 h-4" />
        {data.logs.length === 0 ? 'Log your first meal' : 'Update log'}
      </Link>
    </div>
  )
}
