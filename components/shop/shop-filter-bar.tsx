"use client"

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useCallback } from 'react'

const CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'cookware', label: 'Cookware' },
  { value: 'knives', label: 'Knives' },
  { value: 'pantry', label: 'Pantry' },
  { value: 'apparel', label: 'Apparel' },
  { value: 'books', label: 'Books' },
  { value: 'appliances', label: 'Appliances' },
  { value: 'tools', label: 'Tools' },
]

const SOURCES = [
  { value: '', label: 'All products' },
  { value: 'chef', label: 'Chef merch' },
  { value: 'partner', label: 'Partner brands' },
]

interface ShopFilterBarProps {
  brands?: { brand: string; brand_slug: string }[]
}

export function ShopFilterBar({ brands = [] }: ShopFilterBarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const set = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
      router.push(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams]
  )

  const category = searchParams.get('category') ?? ''
  const source = searchParams.get('source') ?? ''
  const brand = searchParams.get('brand') ?? ''

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Source */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-panel border border-raised">
        {SOURCES.map((s) => (
          <button
            key={s.value}
            onClick={() => set('source', s.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-sans transition-colors ${
              source === s.value
                ? 'bg-signal text-white'
                : 'text-mid hover:text-ice'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Category */}
      <div className="flex items-center gap-1 flex-wrap">
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            onClick={() => set('category', c.value)}
            className={`px-3 py-1.5 rounded-full text-xs font-sans border transition-colors ${
              category === c.value
                ? 'bg-signal/15 border-signal/40 text-signal'
                : 'border-raised text-mid hover:text-ice hover:border-slate'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Brand (only shows when partner products visible) */}
      {brands.length > 0 && source !== 'chef' && (
        <select
          value={brand}
          onChange={(e) => set('brand', e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-panel border border-raised text-xs font-sans text-mid hover:border-slate focus:outline-none focus:border-signal transition-colors"
        >
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b.brand_slug} value={b.brand_slug}>
              {b.brand}
            </option>
          ))}
        </select>
      )}
    </div>
  )
}
