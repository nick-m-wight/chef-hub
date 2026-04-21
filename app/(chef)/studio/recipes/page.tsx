import { requireChef } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, Clock, Users, Utensils, ShoppingBag, Trophy, ExternalLink } from 'lucide-react'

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
  image_url: string | null
}

const ACCESS_BADGE: Record<string, string> = {
  subscribers: 'bg-signal/15 text-signal border-signal/25',
  paid:        'bg-gold/10 text-gold border-gold/25',
}

export default async function ProvisionsPage() {
  const user = await requireChef()
  const supabase = await createClient()

  const { data: items } = await supabase
    .from('recipes')
    .select('id, title, cuisine, prep_time_mins, cook_time_mins, servings, access, price_cents, published_at, tags, is_competition, image_url')
    .eq('chef_id', user.chef!.id)
    .order('created_at', { ascending: false })

  const recipes = (items ?? []) as RecipeRow[]

  return (
    <main className="p-8 max-w-5xl">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-ice">Provisions</h1>
          <p className="text-mid text-sm font-sans mt-1">
            Your culinary library — every recipe earns while you sleep.
          </p>
        </div>
        <Link
          href="/studio/upload"
          className="flex items-center gap-2 px-4 py-2.5 bg-signal/10 border border-signal/25 text-signal rounded-xl text-sm font-sans hover:bg-signal/20 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Provision
        </Link>
      </div>

      {recipes.length === 0 ? (
        <EmptyProvisions />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recipes.map(r => (
            <ProvisionCard key={r.id} recipe={r} />
          ))}
        </div>
      )}
    </main>
  )
}

function ProvisionCard({ recipe: r }: { recipe: RecipeRow }) {
  const totalTime = (r.prep_time_mins ?? 0) + (r.cook_time_mins ?? 0)

  return (
    <div className="relative group bg-panel border border-raised rounded-xl overflow-hidden hover:border-slate transition-colors flex flex-col">
      {/* Thumbnail */}
      <div className="aspect-video bg-green/10 relative flex items-center justify-center">
        {r.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={r.image_url} alt={r.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <Utensils className="w-10 h-10 text-green/40" />
        )}
        <span className={`absolute top-2 left-2 text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border ${
          r.published_at
            ? 'bg-green/15 text-green border-green/30'
            : 'bg-muted/20 text-mid border-muted/30'
        }`}>
          {r.published_at ? 'Live' : 'Draft'}
        </span>
        {r.is_competition && (
          <span className="absolute top-2 right-2 flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded border bg-gold/10 text-gold border-gold/30">
            <Trophy className="w-2.5 h-2.5" />Comp
          </span>
        )}
      </div>

      <Link href={`/studio/recipes/${r.id}/edit`} className="p-3 flex-1 flex flex-col">
        <p className="text-sm text-ice font-medium line-clamp-2 leading-snug mb-2 group-hover:text-signal transition-colors">
          {r.title}
        </p>
        <div className="flex items-center gap-2 text-xs font-mono flex-wrap mb-2">
          {r.cuisine && <span className="text-green">{r.cuisine}</span>}
          {totalTime > 0 && (
            <span className="flex items-center gap-1 text-muted">
              <Clock className="w-3 h-3" />{totalTime}m
            </span>
          )}
          {r.servings && (
            <span className="flex items-center gap-1 text-muted">
              <Users className="w-3 h-3" />{r.servings}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center gap-1.5">
            {r.access !== 'free' && (
              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${ACCESS_BADGE[r.access]}`}>
                {r.access === 'subscribers' ? 'Sub' : 'Paid'}
              </span>
            )}
            {r.access === 'free' && <span className="text-[10px] font-mono text-muted">Free</span>}
          </div>
          {r.price_cents && r.price_cents > 0 && (
            <span className="text-xs font-serif text-ice font-bold">
              ${(r.price_cents / 100).toFixed(2)}
            </span>
          )}
        </div>
      </Link>

      {r.published_at && (
        <a
          href={`/recipes/${r.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-3 right-3 p-1 text-muted hover:text-ice transition-colors"
          title="View as viewer"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      )}
    </div>
  )
}

function EmptyProvisions() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-12 h-12 rounded-full bg-raised flex items-center justify-center mb-4">
        <Utensils className="w-5 h-5 text-muted" />
      </div>
      <p className="text-ice font-medium mb-1">Your pantry is empty</p>
      <p className="text-mid text-sm max-w-sm mb-6">
        Every recipe you publish becomes an asset. Viewers order the ingredients — you earn $0.90 per kit.
      </p>
      <Link
        href="/studio/upload"
        className="flex items-center gap-2 px-5 py-2.5 bg-signal/10 border border-signal/25 text-signal rounded-xl text-sm font-sans hover:bg-signal/20 transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add your first provision
      </Link>
    </div>
  )
}
