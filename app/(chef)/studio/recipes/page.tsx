import { requireChef } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, Clock, Users, Flame, ShoppingBag, BookOpen, Trophy } from 'lucide-react'

export const metadata = { title: 'Provisions — ChefHub Studio' }

type RecipeRow = {
  id: string
  title: string
  cuisine: string | null
  prep_time_mins: number | null
  cook_time_mins: number | null
  servings: number | null
  access: 'free' | 'subscribers' | 'paid'
  price_cents: number | null
  published_at: string | null
  tags: string[] | null
  is_competition: boolean
}

type KitSummary = {
  recipe_id: string | null
  count: number
}

const CUISINE_COLORS: Record<string, string> = {
  Italian:    'bg-amber/15 border-amber/30 text-amber',
  French:     'bg-sky/15 border-sky/30 text-sky',
  Japanese:   'bg-red/10 border-red/25 text-red',
  Mexican:    'bg-green/15 border-green/30 text-green',
  Indian:     'bg-gold/15 border-gold/30 text-gold',
  American:   'bg-signal/15 border-signal/30 text-signal',
  Thai:       'bg-green/15 border-green/30 text-green',
  Chinese:    'bg-red/10 border-red/25 text-red',
  Mediterranean: 'bg-sky/15 border-sky/30 text-sky',
  default:    'bg-raised border-muted/30 text-mid',
}

function cuisineClass(c: string | null) {
  if (!c) return CUISINE_COLORS.default
  return CUISINE_COLORS[c] ?? CUISINE_COLORS.default
}

const ACCESS_BADGE: Record<string, string> = {
  free:        'bg-green/15 text-green border-green/25',
  subscribers: 'bg-signal/15 text-signal border-signal/25',
  paid:        'bg-gold/15 text-gold border-gold/25',
}

export default async function ProvisionsPage() {
  const user = await requireChef()
  const supabase = await createClient()

  const [{ data: items }, { data: kitRows }] = await Promise.all([
    supabase
      .from('recipes')
      .select('id, title, cuisine, prep_time_mins, cook_time_mins, servings, access, price_cents, published_at, tags, is_competition')
      .eq('chef_id', user.chef!.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('kit_orders')
      .select('recipe_id')
      .eq('chef_id', user.chef!.id)
      .not('recipe_id', 'is', null),
  ])

  const recipes = (items ?? []) as RecipeRow[]

  // Kit order counts per recipe
  const kitMap: Record<string, number> = {}
  for (const k of (kitRows ?? []) as unknown as KitSummary[]) {
    if (k.recipe_id) kitMap[k.recipe_id] = (kitMap[k.recipe_id] ?? 0) + 1
  }

  const totalKits = Object.values(kitMap).reduce((s, n) => s + n, 0)
  const kitRoyalties = totalKits * 0.90
  const published = recipes.filter(r => r.published_at).length
  const competition = recipes.filter(r => r.is_competition).length

  return (
    <main className="p-8 max-w-5xl">

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">📖</span>
            <h1 className="text-2xl font-serif font-bold text-ice">Provisions</h1>
          </div>
          <p className="text-mid text-sm font-sans">
            Your culinary library. Every recipe earns while you sleep — viewers order ingredients, you collect the royalty.
          </p>
        </div>
        <Link
          href="/studio/upload"
          className="flex items-center gap-2 px-4 py-2.5 bg-amber/15 border border-amber/35 text-amber rounded-xl text-sm font-sans hover:bg-amber/25 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Provision
        </Link>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard icon={<BookOpen className="w-4 h-4 text-signal" />} value={published} label="Published" sub={`${recipes.length - published} draft`} />
        <StatCard icon={<ShoppingBag className="w-4 h-4 text-green" />} value={totalKits} label="Kit Orders" sub={`$${kitRoyalties.toFixed(2)} earned`} />
        <StatCard icon={<Flame className="w-4 h-4 text-amber" />} value={recipes.filter(r => r.access !== 'free').length} label="Gated" sub="Subscriber or paid" />
        <StatCard icon={<Trophy className="w-4 h-4 text-gold" />} value={competition} label="Competition" sub="Transformation eligible" />
      </div>

      {recipes.length === 0 ? (
        <EmptyProvisions />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {recipes.map(r => {
            const totalTime = (r.prep_time_mins ?? 0) + (r.cook_time_mins ?? 0)
            const kits = kitMap[r.id] ?? 0
            const royalty = kits * 0.90
            return (
              <ProvisionCard
                key={r.id}
                recipe={r}
                totalTime={totalTime}
                kits={kits}
                royalty={royalty}
              />
            )
          })}
        </div>
      )}
    </main>
  )
}

function StatCard({ icon, value, label, sub }: {
  icon: React.ReactNode
  value: number
  label: string
  sub: string
}) {
  return (
    <div className="bg-panel border border-raised rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">{icon}<span className="font-mono text-xs text-mid">{label}</span></div>
      <div className="text-2xl font-serif font-bold text-ice">{value}</div>
      <div className="font-mono text-xs text-muted mt-0.5">{sub}</div>
    </div>
  )
}

function ProvisionCard({ recipe: r, totalTime, kits, royalty }: {
  recipe: RecipeRow
  totalTime: number
  kits: number
  royalty: number
}) {
  const cuisineCls = cuisineClass(r.cuisine)
  const accessCls = ACCESS_BADGE[r.access]

  return (
    <div className="group bg-panel border border-raised rounded-xl overflow-hidden hover:border-amber/30 transition-colors flex flex-col">

      {/* Cuisine color band */}
      <div className={`h-1.5 w-full ${r.cuisine ? `border-b ${cuisineCls.split(' ').find(c => c.startsWith('bg-'))}` : 'bg-raised'}`} />

      <div className="p-4 flex-1 flex flex-col">
        {/* Title + status */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="font-serif text-base font-semibold text-ice leading-snug group-hover:text-amber transition-colors line-clamp-2">
            {r.title}
          </h3>
          <span className={`shrink-0 font-mono text-[10px] px-1.5 py-0.5 rounded border ${
            r.published_at
              ? 'bg-green/15 text-green border-green/30'
              : 'bg-raised text-mid border-muted/30'
          }`}>
            {r.published_at ? 'Live' : 'Draft'}
          </span>
        </div>

        {/* Meta row */}
        <div className="flex items-center gap-3 flex-wrap mb-3">
          {r.cuisine && (
            <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${cuisineCls}`}>
              {r.cuisine}
            </span>
          )}
          {totalTime > 0 && (
            <span className="flex items-center gap-1 font-mono text-xs text-mid">
              <Clock className="w-3 h-3" />{totalTime}m
            </span>
          )}
          {r.servings && (
            <span className="flex items-center gap-1 font-mono text-xs text-mid">
              <Users className="w-3 h-3" />{r.servings}
            </span>
          )}
          <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${accessCls} capitalize`}>
            {r.access === 'subscribers' ? 'Sub' : r.access}
            {r.access === 'paid' && r.price_cents ? ` · $${(r.price_cents / 100).toFixed(0)}` : ''}
          </span>
        </div>

        {/* Tags */}
        {(r.tags ?? []).length > 0 && (
          <div className="flex gap-1 flex-wrap mb-3">
            {(r.tags ?? []).slice(0, 3).map(tag => (
              <span key={tag} className="font-mono text-[10px] text-muted bg-raised px-1.5 py-0.5 rounded">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Kit orders + competition */}
        <div className="flex items-center gap-2 pt-3 border-t border-raised/60">
          {kits > 0 ? (
            <div className="flex items-center gap-1.5 text-green">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="font-mono text-xs font-semibold">{kits} kit{kits !== 1 ? 's' : ''}</span>
              <span className="font-mono text-xs text-mid">· ${royalty.toFixed(2)}</span>
            </div>
          ) : (
            <span className="font-mono text-xs text-muted">No kit orders yet</span>
          )}
          {r.is_competition && (
            <span className="ml-auto flex items-center gap-1 font-mono text-[10px] text-gold">
              <Trophy className="w-3 h-3" />Comp
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex border-t border-raised/60">
        <Link
          href={`/studio/recipes/${r.id}/edit`}
          className="flex-1 text-center font-mono text-xs text-mid py-2.5 hover:text-ice hover:bg-raised/50 transition-colors"
        >
          Edit
        </Link>
        <div className="w-px bg-raised/60" />
        <Link
          href={`/recipes/${r.id}`}
          className="flex-1 text-center font-mono text-xs text-mid py-2.5 hover:text-ice hover:bg-raised/50 transition-colors"
          target="_blank"
        >
          View ↗
        </Link>
      </div>
    </div>
  )
}

function EmptyProvisions() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="text-5xl mb-4 opacity-40">📖</div>
      <p className="text-ice font-serif text-xl font-semibold mb-2">Your pantry is empty</p>
      <p className="text-mid text-sm font-sans max-w-sm mb-2">
        Every recipe you publish becomes an asset. Viewers order the ingredients — you earn $0.90 per kit.
      </p>
      <p className="text-muted text-xs font-mono mb-6">100 recipes × 10 kit orders/mo = $90/mo passive income</p>
      <Link
        href="/studio/upload"
        className="flex items-center gap-2 px-5 py-2.5 bg-amber/15 border border-amber/35 text-amber rounded-xl text-sm font-sans hover:bg-amber/25 transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add your first provision
      </Link>
    </div>
  )
}
