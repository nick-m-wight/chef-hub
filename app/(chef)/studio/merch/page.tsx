import { requireChef } from '@/lib/auth/utils'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { ShoppingBag, Plus, ExternalLink } from 'lucide-react'

export const metadata = { title: 'Merch — ChefHub Studio' }

type MerchRow = {
  id: string
  title: string
  price_cents: number
  fulfillment: 'printful' | 'external'
  product_type: string | null
  published_at: string | null
  external_url: string | null
  image_urls: string[] | null
}

export default async function MerchPage() {
  const user = await requireChef()
  const supabase = await createClient()

  const { data: items } = await supabase
    .from('merch')
    .select('id, title, price_cents, fulfillment, product_type, published_at, external_url, image_urls')
    .eq('chef_id', user.chef!.id)
    .order('created_at', { ascending: false })

  const merch = (items ?? []) as MerchRow[]

  return (
    <main className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-ice">Merch</h1>
          <p className="text-mid text-sm mt-1">Your products and store listings</p>
        </div>
        <Link
          href="/studio/upload"
          className="flex items-center gap-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add product
        </Link>
      </div>

      {merch.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-12 h-12 rounded-full bg-raised flex items-center justify-center mb-4">
            <ShoppingBag className="w-5 h-5 text-muted" />
          </div>
          <p className="text-ice font-medium mb-1">No products yet</p>
          <p className="text-mid text-sm max-w-xs mb-6">
            Create print-on-demand products or link your existing store.
          </p>
          <Link
            href="/studio/upload"
            className="px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
          >
            Add your first product
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {merch.map((item) => (
            <div key={item.id} className="bg-panel border border-raised rounded-xl overflow-hidden hover:border-slate transition-colors">
              <div className="aspect-video bg-sky/10 flex items-center justify-center">
                {item.image_urls?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image_urls[0]} alt={item.title} className="w-full h-full object-cover" />
                ) : (
                  <ShoppingBag className="w-10 h-10 text-sky opacity-40" />
                )}
              </div>
              <div className="p-3">
                <p className="text-sm text-ice font-medium truncate mb-1">{item.title}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-sky font-mono">
                    ${(item.price_cents / 100).toFixed(2)}
                  </span>
                  <div className="flex items-center gap-2">
                    {item.external_url && (
                      <a
                        href={item.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted hover:text-ice transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      item.published_at
                        ? 'bg-green/15 text-green border border-green/30'
                        : 'bg-muted/20 text-mid border border-muted/30'
                    }`}>
                      {item.published_at ? 'Listed' : 'Draft'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
