import { requireChef } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { BookOpen, Plus, Clock } from 'lucide-react'

export const metadata = { title: 'Recipes — ChefHub Studio' }

type RecipeRow = {
  id: string
  title: string
  cuisine: string | null
  prep_time_mins: number | null
  cook_time_mins: number | null
  access: 'free' | 'subscribers' | 'paid'
  published_at: string | null
  tags: string[] | null
}

export default async function RecipesPage() {
  const user = await requireChef()
  const supabase = await createClient()

  const { data: items } = await supabase
    .from('recipes')
    .select('id, title, cuisine, prep_time_mins, cook_time_mins, access, published_at, tags')
    .eq('chef_id', user.chef!.id)
    .order('created_at', { ascending: false })

  const recipes = (items ?? []) as RecipeRow[]

  return (
    <main className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-ice">Recipes</h1>
          <p className="text-mid text-sm mt-1">Your published and draft recipes</p>
        </div>
        <Link
          href="/studio/upload"
          className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add recipe
        </Link>
      </div>

      {recipes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-12 h-12 rounded-full bg-raised flex items-center justify-center mb-4">
            <BookOpen className="w-5 h-5 text-muted" />
          </div>
          <p className="text-ice font-medium mb-1">No recipes yet</p>
          <p className="text-mid text-sm max-w-xs mb-6">
            Share your recipes for free, gate them behind a subscription, or sell one-time access.
          </p>
          <Link
            href="/studio/upload"
            className="px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
          >
            Add your first recipe
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {recipes.map((r) => {
            const totalTime = (r.prep_time_mins ?? 0) + (r.cook_time_mins ?? 0)
            return (
              <div
                key={r.id}
                className="flex items-center gap-4 bg-panel border border-raised rounded-xl p-4 hover:border-slate transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-green/10 flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5 text-green" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-ice font-medium truncate">{r.title}</p>
                  <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                    {r.cuisine && <span className="text-muted text-xs font-mono">{r.cuisine}</span>}
                    {totalTime > 0 && (
                      <span className="text-muted text-xs font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {totalTime} min
                      </span>
                    )}
                    {r.access && r.access !== 'free' && (
                      <span className="text-sky text-xs font-mono capitalize">
                        {r.access === 'subscribers' ? 'Subscribers' : 'Paid'}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {(r.tags ?? []).slice(0, 2).map((tag) => (
                    <span key={tag} className="text-[10px] font-mono text-muted bg-raised px-1.5 py-0.5 rounded">
                      {tag}
                    </span>
                  ))}
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                    r.published_at
                      ? 'bg-green/15 text-green border-green/30'
                      : 'bg-muted/20 text-mid border-muted/30'
                  }`}>
                    {r.published_at ? 'Published' : 'Draft'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}
