"use client"

import { useState } from 'react'
import Link from 'next/link'
import { ShoppingBag, ArrowLeft, Flame } from 'lucide-react'
import { ProductCard } from '@/components/shop/product-card'
import { CartDrawer, CartItem } from '@/components/shop/cart-drawer'
import type { ShopMerchItem } from '@/lib/data/shop'

interface ChefShopClientProps {
  chef: {
    id: string
    display_name: string | null
    slug: string
    avatar_url: string | null
  }
  items: ShopMerchItem[]
  isAuthed: boolean
}

export function ChefShopClient({ chef, items, isAuthed }: ChefShopClientProps) {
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

  const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0)
  const name = chef.display_name ?? chef.slug
  const bestseller = items.find((i) => i.is_featured)

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-deep border-b border-raised">
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Link
                href={`/chef/${chef.slug}`}
                className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-mid transition-colors mb-3"
              >
                <ArrowLeft className="w-3 h-3" />
                Back to {name}'s profile
              </Link>
              <h1 className="text-3xl font-serif font-bold text-ice">
                {name}'s Shop
              </h1>
              <p className="text-mid text-sm mt-1">
                {items.length} {items.length === 1 ? 'product' : 'products'}
              </p>
            </div>

            <button
              onClick={() => setCartOpen(true)}
              className="relative flex items-center gap-2 px-4 py-2 bg-panel border border-raised rounded-xl text-ice hover:border-slate transition-colors shrink-0"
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
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 max-w-5xl space-y-12">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <ShoppingBag className="w-12 h-12 text-muted mb-4" />
            <p className="text-ice font-medium mb-1">No products yet</p>
            <p className="text-mid text-sm max-w-xs">
              {name} hasn't listed any products yet. Check back soon.
            </p>
          </div>
        ) : (
          <>
            {/* Bestseller callout */}
            {bestseller && (
              <section>
                <div className="flex items-center gap-2 mb-5">
                  <Flame className="w-4 h-4 text-amber" />
                  <h2 className="text-base font-serif font-bold text-ice">Most popular</h2>
                </div>
                <div className="max-w-xs">
                  <ProductCard item={bestseller} onAddToCart={addToCart} />
                </div>
              </section>
            )}

            {/* Full catalog */}
            <section>
              {bestseller && (
                <h2 className="text-base font-serif font-bold text-ice mb-5">All products</h2>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {items.map((item) => (
                  <ProductCard key={item.id} item={item} onAddToCart={addToCart} />
                ))}
              </div>
            </section>
          </>
        )}
      </div>

      <CartDrawer
        checkoutMode="chef"
        chefId={chef.id}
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
