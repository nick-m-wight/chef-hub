"use client"

import { useState, useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import { ShoppingBag, Flame, Sparkles } from 'lucide-react'
import { ProductCard } from '@/components/shop/product-card'
import { ShopFilterBar } from '@/components/shop/shop-filter-bar'
import { CartDrawer, CartItem } from '@/components/shop/cart-drawer'
import type { ShopMerchItem, ShopPartnerItem } from '@/lib/data/shop'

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

  // Apply filters
  const filteredFeatured = useMemo(() => {
    if (source === 'partner') return []
    return featured.filter((item) => {
      if (category && (item as ShopMerchItem).fulfillment) {
        // merch doesn't have category — pass through
      }
      return true
    })
  }, [featured, source, category])

  const filteredFresh = useMemo(() => {
    if (source === 'partner') return []
    return fresh
  }, [fresh, source])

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
      <div className="relative overflow-hidden bg-deep border-b border-raised">
        <div className="absolute inset-0 bg-gradient-to-br from-amber/[0.04] via-transparent to-signal/[0.04] pointer-events-none" />
        <div className="container mx-auto px-4 py-12 max-w-6xl relative">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-signal uppercase tracking-widest mb-2">ChefHub</p>
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-ice leading-tight">
                The Shop
              </h1>
              <p className="text-mid mt-2 text-sm max-w-md">
                Chef-curated gear, pantry essentials, and the products that actually live in professional kitchens.
              </p>
            </div>

            {/* Cart button */}
            <button
              onClick={() => setCartOpen(true)}
              className="relative flex items-center gap-2 px-4 py-2 bg-panel border border-raised rounded-xl text-ice hover:border-slate transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-sm font-sans">Cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center rounded-full bg-signal text-white text-[10px] font-mono">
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
        {!hasFilters && filteredFresh.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="w-4 h-4 text-signal" />
              <h2 className="text-lg font-serif font-bold text-ice">Fresh Drops</h2>
              <span className="text-xs font-mono text-muted ml-1">New in the last 14 days</span>
            </div>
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
            <div className="flex items-center gap-2 mb-6">
              <Flame className="w-4 h-4 text-amber" />
              <h2 className="text-lg font-serif font-bold text-ice">
                {hasFilters ? "Chef Merch" : "Chef Bestsellers"}
              </h2>
              {!hasFilters && (
                <span className="text-xs font-mono text-muted ml-1">Top product per chef</span>
              )}
            </div>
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
            <div className="flex items-center gap-2 mb-6">
              <ShoppingBag className="w-4 h-4 text-sky" />
              <h2 className="text-lg font-serif font-bold text-ice">Partner Brands</h2>
              <span className="text-xs font-mono text-muted ml-1">Curated by ChefHub</span>
            </div>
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
            <ShoppingBag className="w-12 h-12 text-muted mb-4" />
            <p className="text-ice font-medium mb-1">Nothing here yet</p>
            <p className="text-mid text-sm max-w-xs">
              {hasFilters
                ? 'No products match your current filters.'
                : 'The shop opens when chefs start listing products.'}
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
