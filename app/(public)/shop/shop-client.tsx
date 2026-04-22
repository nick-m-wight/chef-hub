"use client"

import { useState, useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import { ShoppingBag, Flame, Sparkles } from 'lucide-react'
import { ProductCard } from '@/components/shop/product-card'
import { ShopFilterBar } from '@/components/shop/shop-filter-bar'
import { CartDrawer, CartItem } from '@/components/shop/cart-drawer'
import type { ShopMerchItem, ShopPartnerItem } from '@/lib/data/shop'

const MERCH_CATEGORY_MAP: Record<string, string[]> = {
  apparel: ['tshirt', 'hoodie', 'hat', 'apron', 'tote_bag'],
  books:   ['cookbook'],
  tools:   ['cutting_board', 'kitchen_towel', 'mug', 'tumbler', 'pint_glass', 'sticker'],
}

interface ShopClientProps {
  featured: ShopMerchItem[]
  fresh: ShopMerchItem[]
  partners: ShopPartnerItem[]
  brands: { brand: string; brand_slug: string }[]
  isAuthed: boolean
}

export function ShopClient({ featured, fresh, partners, brands, isAuthed }: ShopClientProps) {
  const searchParams = useSearchParams()
  const source = searchParams.get('source') ?? ''
  const category = searchParams.get('category') ?? ''
  const brand = searchParams.get('brand') ?? ''

  const [cartOpen, setCartOpen] = useState(false)
  const [cartItems, setCartItems] = useState<CartItem[]>([])

  function addToCart(item: CartItem) {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === item.id)
      if (existing) {
        return prev.map((i) => i.id === item.id ? { ...i, qty: i.qty + 1 } : i)
      }
      return [...prev, item]
    })
    setCartOpen(true)
  }

  function updateQty(id: string, qty: number) {
    if (qty <= 0) {
      setCartItems((prev) => prev.filter((i) => i.id !== id))
    } else {
      setCartItems((prev) => prev.map((i) => i.id === id ? { ...i, qty } : i))
    }
  }

  function matchesMerchCategory(item: ShopMerchItem, cat: string): boolean {
    if (!cat) return true
    const allowed = MERCH_CATEGORY_MAP[cat]
    if (!allowed) return false
    return allowed.includes(item.product_type ?? '')
  }

  // Apply filters
  const filteredFeatured = useMemo(() => {
    if (source === 'partner') return []
    return featured.filter((item) => matchesMerchCategory(item, category))
  }, [featured, source, category])

  const filteredFresh = useMemo(() => {
    if (source === 'partner') return []
    return fresh.filter((item) => matchesMerchCategory(item, category))
  }, [fresh, source, category])

  const filteredPartners = useMemo(() => {
    if (source === 'chef') return []
    return partners.filter((item) => {
      if (category && item.category !== category) return false
      if (brand && item.brand_slug !== brand) return false
      return true
    })
  }, [partners, source, category, brand])

  const hasFilters = !!(source || category || brand)
  const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0)

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-b from-deep to-bg border-b border-quest-gold/15">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,168,76,0.06)_0%,transparent_60%)] pointer-events-none" />
        <div className="container mx-auto px-4 py-14 max-w-6xl relative">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-quest-gold tracking-widest uppercase mb-3">
                🏺 &nbsp;The Market
              </p>
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-ice leading-tight">
                The Market
              </h1>
              <p className="text-mid mt-2 text-base max-w-md font-sans">
                Chef-curated gear, pantry essentials, and the products that actually live in professional kitchens.
              </p>
              <div className="mt-5 flex items-center gap-4">
                <div className="h-px w-12 bg-gradient-to-r from-transparent to-quest-gold/40" />
                <span className="font-mono text-xs text-quest-gold/50 tracking-widest">THE HEARTH</span>
                <div className="h-px w-12 bg-gradient-to-l from-transparent to-quest-gold/40" />
              </div>
            </div>

            {/* Cart button */}
            <button
              onClick={() => setCartOpen(true)}
              className="relative flex items-center gap-2 px-4 py-2.5 bg-quest-panel border border-quest-gold/25 rounded-xl text-ice hover:border-quest-gold/50 transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-quest-gold" />
              <span className="text-sm font-sans">Satchel</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center rounded-full bg-quest-gold text-quest-panel text-[10px] font-mono font-bold">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          {/* Filters */}
          <div className="mt-8">
            <ShopFilterBar brands={brands} />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 max-w-6xl space-y-16">
        {/* Fresh Drops strip */}
        {source !== 'partner' && filteredFresh.length > 0 && (
          <section>
            <MarketSectionHeader icon={<Sparkles className="w-4 h-4" />} label="Fresh Arrivals" sub="New in the last 14 days" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredFresh.map((item) => (
                <ProductCard key={item.id} item={item} onAddToCart={addToCart} />
              ))}
            </div>
          </section>
        )}

        {/* Chef bestsellers */}
        {filteredFeatured.length > 0 && (
          <section>
            <MarketSectionHeader
              icon={<Flame className="w-4 h-4" />}
              label={hasFilters ? "Chef Merch" : "Chef Bestsellers"}
              sub={hasFilters ? "From the guild" : "Top product per chef"}
              warm
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredFeatured.map((item) => (
                <ProductCard key={item.id} item={item} onAddToCart={addToCart} />
              ))}
            </div>
          </section>
        )}

        {/* Partner listings */}
        {filteredPartners.length > 0 && (
          <section>
            <MarketSectionHeader icon={<ShoppingBag className="w-4 h-4" />} label="Curated Provisions" sub="Partner brands, trusted by chefs" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredPartners.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Empty state */}
        {filteredFeatured.length === 0 && filteredPartners.length === 0 && filteredFresh.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="text-5xl mb-4 opacity-30">🏺</div>
            <p className="text-ice font-sans text-lg font-medium mb-2">The market stalls are empty</p>
            <p className="text-mid font-sans text-base max-w-xs">
              {hasFilters
                ? 'No provisions match your current filters.'
                : 'The market opens when chefs start listing products.'}
            </p>
          </div>
        )}
      </div>

      <CartDrawer
        checkoutMode="common"
        isAuthed={isAuthed}
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={updateQty}
        onClear={() => setCartItems([])}
      />
    </div>
  )
}

function MarketSectionHeader({
  icon,
  label,
  sub,
  warm,
}: {
  icon: React.ReactNode
  label: string
  sub: string
  warm?: boolean
}) {
  return (
    <div className="flex items-center gap-3 mb-8">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center
        ${warm
          ? 'bg-amber/10 border border-amber/25 text-amber'
          : 'bg-quest-gold/10 border border-quest-gold/25 text-quest-gold'
        }`}>
        {icon}
      </div>
      <div>
        <h2 className="text-xl font-serif font-bold text-ice leading-none">{label}</h2>
        <p className="font-mono text-xs text-mid mt-0.5">{sub}</p>
      </div>
      <div className="flex-1 h-px bg-gradient-to-r from-quest-gold/20 to-transparent ml-2" />
    </div>
  )
}
