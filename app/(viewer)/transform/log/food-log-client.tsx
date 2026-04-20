'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { Search, Plus, Trash2, Loader2, ChefHat, ArrowLeft, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { calcPoints } from '@/lib/transform/points'

type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

interface FoodResult {
  fdcId: number
  name: string
  fullName: string
  calories: number
  proteinG: number
  fatG: number
  satFatG: number
  sugarG: number
  fiberG: number
  points: number
}

interface LogEntry {
  id: string
  meal_type: string
  food_name: string | null
  recipe_id: string | null
  usda_fdc_id: string | null
  servings: number
  calories: number | null
  protein_g: number | null
  fat_g: number | null
  sat_fat_g: number | null
  sugar_g: number | null
  fiber_g: number | null
  points: number
}

interface ChefRecipe {
  id: string
  title: string
  cuisine: string | null
  calories_per_serving: number | null
  protein_g_per_serving: number | null
  fat_g_per_serving: number | null
  sat_fat_g_per_serving: number | null
  sugar_g_per_serving: number | null
  fiber_g_per_serving: number | null
  points_per_serving: number | null
}

interface Props {
  budget: number
  initialLogs: LogEntry[]
  today: string
  chefRecipes: ChefRecipe[]
}

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

// ── Food image helpers ────────────────────────────────────────────────────────

// Module-level cache so each food name only hits the API once per session
const imgUrlCache: Record<string, string | null> = {}

function FoodImg({ name, className }: { name: string; className?: string }) {
  const [src, setSrc] = useState<string | null | undefined>(
    name in imgUrlCache ? imgUrlCache[name] : undefined
  )

  useEffect(() => {
    if (!name || name in imgUrlCache) return
    let cancelled = false
    fetch(`/api/nutrition/image?q=${encodeURIComponent(name)}`)
      .then((r) => r.json())
      .then(({ imageUrl }: { imageUrl: string | null }) => {
        imgUrlCache[name] = imageUrl
        if (!cancelled) setSrc(imageUrl)
      })
      .catch(() => {
        imgUrlCache[name] = null
        if (!cancelled) setSrc(null)
      })
    return () => { cancelled = true }
  }, [name])

  if (src === undefined) {
    return <div className={cn('bg-raised animate-pulse rounded', className)} />
  }
  if (!src) {
    return (
      <div className={cn('flex items-center justify-center bg-raised text-xl', className)}>
        🍽️
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={name}
      className={cn('object-cover', className)}
      onError={() => setSrc(null)}
    />
  )
}

// ── Detail link helpers ───────────────────────────────────────────────────────

function entryDetailHref(entry: LogEntry): string | null {
  if (entry.recipe_id) return `/recipes/${entry.recipe_id}`
  if (entry.usda_fdc_id) return `https://fdc.nal.usda.gov/food-details/${entry.usda_fdc_id}/nutrients`
  return null
}

function DetailLink({
  href,
  external,
  className,
  children,
}: {
  href: string
  external?: boolean
  className?: string
  children: React.ReactNode
}) {
  if (external) {
    return <a href={href} target="_blank" rel="noreferrer" className={className}>{children}</a>
  }
  return <Link href={href} className={className}>{children}</Link>
}

// ── Hover image card ──────────────────────────────────────────────────────────

function HoverCard({
  entry,
  onMouseEnter,
  onMouseLeave,
}: {
  entry: LogEntry
  onMouseEnter: () => void
  onMouseLeave: () => void
}) {
  const href = entryDetailHref(entry)
  const isExternal = !!entry.usda_fdc_id && !entry.recipe_id
  const name = entry.food_name ?? ''

  return (
    <div
      className="absolute bottom-full left-0 mb-2 z-50 w-48 bg-panel border border-raised rounded-xl shadow-2xl overflow-hidden"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {href ? (
        <DetailLink href={href} external={isExternal} className="block">
          <FoodImg name={name} className="w-full h-28 rounded-t-xl" />
        </DetailLink>
      ) : (
        <FoodImg name={name} className="w-full h-28 rounded-t-xl" />
      )}

      <div className="px-3 py-2 space-y-1">
        {entry.calories != null && (
          <div className="flex justify-between text-[11px]">
            <span className="text-muted">Calories</span>
            <span className="text-ice font-mono">{entry.calories}</span>
          </div>
        )}
        {entry.protein_g != null && (
          <div className="flex justify-between text-[11px]">
            <span className="text-muted">Protein</span>
            <span className="text-ice font-mono">{entry.protein_g}g</span>
          </div>
        )}
        {entry.fat_g != null && (
          <div className="flex justify-between text-[11px]">
            <span className="text-muted">Fat</span>
            <span className="text-ice font-mono">{entry.fat_g}g</span>
          </div>
        )}
        {entry.fiber_g != null && (
          <div className="flex justify-between text-[11px]">
            <span className="text-muted">Fiber</span>
            <span className="text-ice font-mono">{entry.fiber_g}g</span>
          </div>
        )}
        {href && (
          <div className="pt-1 border-t border-raised">
            <DetailLink href={href} external={isExternal} className="text-[11px] text-signal font-mono hover:underline">
              View details →
            </DetailLink>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export function FoodLogClient({ budget, initialLogs, today, chefRecipes }: Props) {
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [tab, setTab] = useState<'search' | 'recipes'>('search')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<FoodResult[]>([])
  const [searching, setSearching] = useState(false)
  const [adding, setAdding] = useState<number | string | null>(null)
  const [justAdded, setJustAdded] = useState<number | string | null>(null)
  const [selectedMeal, setSelectedMeal] = useState<MealType>('snack')
  const [servings, setServings] = useState<Record<number | string, string>>({})
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Hover card state — delayed hide so users can mouse into the card to click links
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  function showCard(id: string) {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
    setHoveredId(id)
  }

  function scheduleHide() {
    hideTimerRef.current = setTimeout(() => setHoveredId(null), 200)
  }

  const pointsUsed = logs.reduce((s, l) => s + l.points, 0)
  const remaining = budget - pointsUsed

  // Debounced USDA search
  useEffect(() => {
    if (tab !== 'search') return
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (query.length < 2) { setResults([]); return }

    debounceRef.current = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await fetch(`/api/nutrition/search?q=${encodeURIComponent(query)}`)
        const data = await res.json()
        setResults(data.results ?? [])
      } catch {
        setResults([])
      } finally {
        setSearching(false)
      }
    }, 400)

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [query, tab])

  async function addFoodItem(food: FoodResult) {
    const s = parseFloat(servings[food.fdcId] || '1')
    if (isNaN(s) || s <= 0) return
    setAdding(food.fdcId)

    const pts = calcPoints(
      Math.round(food.calories * s),
      food.satFatG * s,
      food.sugarG * s,
      food.proteinG * s
    )

    const res = await fetch('/api/transform/food-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        logged_date: today,
        meal_type: selectedMeal,
        food_name: food.name,
        usda_fdc_id: String(food.fdcId),
        servings: s,
        calories: food.calories,
        protein_g: food.proteinG,
        fat_g: food.fatG,
        sat_fat_g: food.satFatG,
        sugar_g: food.sugarG,
        fiber_g: food.fiberG,
      }),
    })

    if (res.ok) {
      const { id } = await res.json()
      setLogs((prev) => [
        ...prev,
        {
          id,
          meal_type: selectedMeal,
          food_name: food.name,
          recipe_id: null,
          usda_fdc_id: String(food.fdcId),
          servings: s,
          calories: Math.round(food.calories * s),
          protein_g: Math.round(food.proteinG * s * 10) / 10,
          fat_g: Math.round(food.fatG * s * 10) / 10,
          sat_fat_g: Math.round(food.satFatG * s * 10) / 10,
          sugar_g: Math.round(food.sugarG * s * 10) / 10,
          fiber_g: Math.round(food.fiberG * s * 10) / 10,
          points: pts,
        },
      ])
      setJustAdded(food.fdcId)
      setTimeout(() => setJustAdded(null), 1500)
    }
    setAdding(null)
  }

  async function addRecipe(recipe: ChefRecipe) {
    if (!recipe.calories_per_serving) return
    const s = parseFloat(servings[recipe.id] || '1')
    if (isNaN(s) || s <= 0) return
    setAdding(recipe.id)

    const pts = recipe.points_per_serving
      ? Math.round(recipe.points_per_serving * s)
      : calcPoints(
          Math.round(recipe.calories_per_serving * s),
          (recipe.sat_fat_g_per_serving ?? 0) * s,
          (recipe.sugar_g_per_serving ?? 0) * s,
          (recipe.protein_g_per_serving ?? 0) * s
        )

    const res = await fetch('/api/transform/food-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        logged_date: today,
        meal_type: selectedMeal,
        recipe_id: recipe.id,
        food_name: recipe.title,
        servings: s,
        calories: recipe.calories_per_serving,
        protein_g: recipe.protein_g_per_serving ?? 0,
        fat_g: recipe.fat_g_per_serving ?? 0,
        sat_fat_g: recipe.sat_fat_g_per_serving ?? 0,
        sugar_g: recipe.sugar_g_per_serving ?? 0,
        fiber_g: recipe.fiber_g_per_serving ?? 0,
      }),
    })

    if (res.ok) {
      const { id } = await res.json()
      setLogs((prev) => [
        ...prev,
        {
          id,
          meal_type: selectedMeal,
          food_name: recipe.title,
          recipe_id: recipe.id,
          usda_fdc_id: null,
          servings: s,
          calories: Math.round(recipe.calories_per_serving! * s),
          protein_g: Math.round((recipe.protein_g_per_serving ?? 0) * s * 10) / 10,
          fat_g: Math.round((recipe.fat_g_per_serving ?? 0) * s * 10) / 10,
          sat_fat_g: Math.round((recipe.sat_fat_g_per_serving ?? 0) * s * 10) / 10,
          sugar_g: Math.round((recipe.sugar_g_per_serving ?? 0) * s * 10) / 10,
          fiber_g: Math.round((recipe.fiber_g_per_serving ?? 0) * s * 10) / 10,
          points: pts,
        },
      ])
      setJustAdded(recipe.id)
      setTimeout(() => setJustAdded(null), 1500)
    }
    setAdding(null)
  }

  async function removeLog(id: string) {
    const res = await fetch(`/api/transform/food-log/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setLogs((prev) => prev.filter((l) => l.id !== id))
    } else {
      console.error('[removeLog] delete failed', res.status, await res.text().catch(() => ''))
    }
  }

  async function updateServings(id: string, newServings: number) {
    if (isNaN(newServings) || newServings <= 0) return
    setUpdatingId(id)
    const res = await fetch(`/api/transform/food-log/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ servings: newServings }),
    })
    if (res.ok) {
      const { servings, points } = await res.json()
      setLogs((prev) =>
        prev.map((l) => l.id === id ? { ...l, servings, points } : l)
      )
    }
    setUpdatingId(null)
  }

  const logsByMeal = MEAL_TYPES.reduce((acc, meal) => {
    acc[meal] = logs.filter((l) => l.meal_type === meal)
    return acc
  }, {} as Record<MealType, LogEntry[]>)

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => { window.location.href = '/transform' }}
            className="text-muted hover:text-ice transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-serif font-bold text-ice">Log food</h1>
          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center gap-2 bg-panel border border-raised rounded-lg px-3 py-1.5">
              <span className={cn('text-sm font-mono font-bold', remaining >= 0 ? 'text-green' : 'text-red')}>
                {remaining}
              </span>
              <span className="text-xs text-muted">pts left</span>
            </div>
            <button
              onClick={() => { window.location.href = '/transform' }}
              className="px-4 py-1.5 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
        <p className="text-xs text-muted mb-4">Items save automatically when you tap <strong className="text-mid">+</strong></p>

        {/* Meal type + search area */}
        <div className="bg-panel border border-raised rounded-2xl p-5 mb-6">
          {/* Meal selector */}
          <div className="flex gap-2 mb-4">
            {MEAL_TYPES.map((m) => (
              <button
                key={m}
                onClick={() => setSelectedMeal(m)}
                className={cn(
                  'flex-1 py-1.5 rounded-lg text-xs font-sans capitalize transition-colors border',
                  selectedMeal === m
                    ? 'bg-signal/15 border-signal/40 text-signal'
                    : 'bg-raised border-raised text-muted hover:text-ice'
                )}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Tab toggle */}
          <div className="flex gap-1 border-b border-raised mb-4">
            {(['search', 'recipes'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  'px-4 py-2 text-sm font-sans border-b-2 -mb-px transition-colors',
                  tab === t ? 'border-signal text-ice' : 'border-transparent text-muted hover:text-ice'
                )}
              >
                {t === 'search' ? 'Search foods' : 'ChefHub recipes'}
              </button>
            ))}
          </div>

          {tab === 'search' && (
            <>
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search foods (e.g. chicken breast, brown rice…)"
                  className="w-full bg-raised border border-raised rounded-lg pl-9 pr-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
                />
                {searching && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted animate-spin" />
                )}
              </div>
              <p className="text-[11px] text-muted mb-3">Values are per 100g. Adjust servings below.</p>

              {results.length > 0 && (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {results.map((food) => (
                    <div key={food.fdcId} className="flex items-center gap-3 p-3 bg-raised rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-ice truncate">{food.name}</p>
                        <p className="text-[11px] text-muted font-mono">
                          {food.calories} cal · {food.proteinG}g protein · {food.points} pts / 100g
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="relative w-16">
                          <input
                            type="number"
                            min="0.1"
                            max="50"
                            step="0.1"
                            value={servings[food.fdcId] ?? '1'}
                            onChange={(e) =>
                              setServings((prev) => ({ ...prev, [food.fdcId]: e.target.value }))
                            }
                            className="w-full bg-panel border border-raised rounded px-2 py-1 text-ice text-xs text-center focus:outline-none focus:ring-1 focus:ring-signal"
                          />
                        </div>
                        <button
                          onClick={() => addFoodItem(food)}
                          disabled={adding === food.fdcId}
                          className={cn(
                            'w-7 h-7 rounded-lg flex items-center justify-center transition-colors disabled:opacity-50',
                            justAdded === food.fdcId ? 'bg-green' : 'bg-signal hover:bg-signal/80'
                          )}
                        >
                          {adding === food.fdcId
                            ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                            : justAdded === food.fdcId
                              ? <Check className="w-3.5 h-3.5 text-white" />
                              : <Plus className="w-3.5 h-3.5 text-white" />
                          }
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {query.length >= 2 && !searching && results.length === 0 && (
                <p className="text-muted text-sm text-center py-4">No results for &quot;{query}&quot;</p>
              )}
            </>
          )}

          {tab === 'recipes' && (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {chefRecipes.length === 0 && (
                <p className="text-muted text-sm text-center py-6">
                  No ChefHub recipes with nutrition info yet.
                </p>
              )}
              {chefRecipes.map((recipe) => (
                <div key={recipe.id} className="flex items-center gap-3 p-3 bg-raised rounded-lg">
                  <ChefHat className="w-4 h-4 text-signal shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-ice truncate">{recipe.title}</p>
                    <p className="text-[11px] text-muted font-mono">
                      {recipe.calories_per_serving} cal · {recipe.points_per_serving ?? '?'} pts / serving
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="relative w-16">
                      <input
                        type="number"
                        min="0.1"
                        max="20"
                        step="0.5"
                        value={servings[recipe.id] ?? '1'}
                        onChange={(e) =>
                          setServings((prev) => ({ ...prev, [recipe.id]: e.target.value }))
                        }
                        className="w-full bg-panel border border-raised rounded px-2 py-1 text-ice text-xs text-center focus:outline-none focus:ring-1 focus:ring-signal"
                      />
                    </div>
                    <button
                      onClick={() => addRecipe(recipe)}
                      disabled={adding === recipe.id}
                      className={cn(
                        'w-7 h-7 rounded-lg flex items-center justify-center transition-colors disabled:opacity-50',
                        justAdded === recipe.id ? 'bg-green' : 'bg-signal hover:bg-signal/80'
                      )}
                    >
                      {adding === recipe.id
                        ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                        : justAdded === recipe.id
                          ? <Check className="w-3.5 h-3.5 text-white" />
                          : <Plus className="w-3.5 h-3.5 text-white" />
                      }
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Today's log by meal */}
        {logs.length > 0 && (
          <div className="space-y-5">
            {MEAL_TYPES.map((meal) => {
              const entries = logsByMeal[meal]
              if (entries.length === 0) return null
              const mealPts = entries.reduce((s, e) => s + e.points, 0)
              return (
                <div key={meal} className="bg-panel border border-raised rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-mono text-muted uppercase tracking-wider capitalize">{meal}</p>
                    <p className="text-sm font-mono text-ice">{mealPts} pts</p>
                  </div>
                  <div className="space-y-2">
                    {entries.map((entry) => {
                      const href = entryDetailHref(entry)
                      const isExternal = !!entry.usda_fdc_id && !entry.recipe_id
                      const isHovered = hoveredId === entry.id

                      return (
                        <div
                          key={entry.id}
                          className="relative flex items-center gap-2"
                          onMouseEnter={() => showCard(entry.id)}
                          onMouseLeave={scheduleHide}
                        >
                          {isHovered && (
                            <HoverCard
                              entry={entry}
                              onMouseEnter={() => showCard(entry.id)}
                              onMouseLeave={scheduleHide}
                            />
                          )}

                          {href ? (
                            <DetailLink
                              href={href}
                              external={isExternal}
                              className="flex-1 text-sm text-mid truncate min-w-0 hover:text-signal transition-colors"
                            >
                              {entry.food_name ?? 'Unknown food'}
                            </DetailLink>
                          ) : (
                            <p className="flex-1 text-sm text-mid truncate min-w-0">
                              {entry.food_name ?? 'Unknown food'}
                            </p>
                          )}

                          <div className="flex items-center gap-1 shrink-0">
                            <span className="text-xs text-muted">×</span>
                            <input
                              type="number"
                              min="0.1"
                              max="50"
                              step="0.1"
                              defaultValue={entry.servings}
                              onBlur={(e) => {
                                const val = parseFloat(e.target.value)
                                if (val !== entry.servings) updateServings(entry.id, val)
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
                              }}
                              className="w-14 bg-raised border border-raised rounded px-1.5 py-0.5 text-ice text-xs text-center focus:outline-none focus:ring-1 focus:ring-signal"
                            />
                          </div>
                          <span className={cn(
                            'text-sm font-mono shrink-0 w-14 text-right transition-opacity',
                            updatingId === entry.id ? 'opacity-40' : 'text-ice'
                          )}>
                            {entry.points} pts
                          </span>
                          <button
                            onClick={() => removeLog(entry.id)}
                            className="text-muted hover:text-red transition-colors shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}

            {/* Day total */}
            <div className="bg-panel border border-raised rounded-2xl p-4 flex items-center justify-between">
              <p className="text-sm font-mono text-muted uppercase tracking-wider">Day total</p>
              <div className="flex items-center gap-3">
                <span className="text-lg font-serif font-bold text-ice">{pointsUsed}</span>
                <span className="text-muted text-sm">/ {budget} pts</span>
                <span className={cn('text-sm font-mono', remaining >= 0 ? 'text-green' : 'text-red')}>
                  ({remaining >= 0 ? `${remaining} left` : `${Math.abs(remaining)} over`})
                </span>
              </div>
            </div>
          </div>
        )}

        {logs.length === 0 && (
          <p className="text-center text-muted text-sm py-8">Nothing logged yet — search for a food above.</p>
        )}
      </div>
    </div>
  )
}
