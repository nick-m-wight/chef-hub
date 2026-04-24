"use client"

import Link from 'next/link'
import { ShoppingBag, ExternalLink, Flame, Sparkles } from 'lucide-react'
import { logPartnerClick } from './click-tracker'
import type { ShopMerchItem, ShopPartnerItem } from '@/lib/data/shop'
import type { CartItem } from './cart-drawer'

interface ProductCardProps {
  item: ShopMerchItem | ShopPartnerItem
  onAddToCart?: (item: CartItem) => void
}

export function ProductCard({ item, onAddToCart }: ProductCardProps) {
  const isMerch = item.source === 'chef'
  const merch = isMerch ? (item as ShopMerchItem) : null
  const partner = !isMerch ? (item as ShopPartnerItem) : null

  const imageUrl = isMerch ? merch!.image_url : partner!.image_url
  const tagLabel = item.tag_label
  const isFeatured = item.is_featured

  async function handleExternalClick(url: string) {
    if (!isMerch) {
      await logPartnerClick(item.id)
    }
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="group relative flex flex-col bg-panel border border-raised rounded-2xl overflow-hidden hover:border-slate transition-colors">
      {/* Featured badge */}
      {isFeatured && isMerch && (
        <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber/20 border border-amber/40 text-amber text-[10px] font-mono">
          <Flame className="w-2.5 h-2.5" />
          Bestseller
        </div>
      )}

      {/* Tag label (e.g. "New", "Low stock") */}
      {tagLabel && !(isFeatured && isMerch) && (
        <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1 px-2 py-0.5 rounded-full bg-signal/20 border border-signal/40 text-signal text-[10px] font-mono">
          <Sparkles className="w-2.5 h-2.5" />
          {tagLabel}
        </div>
      )}

      {/* Source badge */}
      {!isMerch && (
        <div className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full bg-deep/80 border border-raised text-muted text-[10px] font-mono">
          {partner!.brand}
        </div>
      )}

      {/* Image */}
      {isMerch ? (
        <Link href={`/shop/${item.id}`} className="aspect-square bg-raised overflow-hidden block">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={item.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ShoppingBag className="w-10 h-10 text-muted" />
            </div>
          )}
        </Link>
      ) : (
        <div className="aspect-square bg-raised overflow-hidden">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={item.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ShoppingBag className="w-10 h-10 text-muted" />
            </div>
          )}
        </div>
      )}

      {/* Info */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        <div className="flex-1">
          {/* Chef attribution */}
          {isMerch && merch!.chef && (
            <Link
              href={`/chef/${merch!.chef.slug}`}
              className="text-[11px] font-mono text-mid hover:text-signal transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              {merch!.chef.display_name ?? merch!.chef.slug}
            </Link>
          )}

          {isMerch ? (
            <Link href={`/shop/${item.id}`} className="block text-sm font-medium text-ice leading-snug mt-0.5 line-clamp-2 hover:text-signal transition-colors">
              {item.title}
            </Link>
          ) : (
            <p className="text-sm font-medium text-ice leading-snug mt-0.5 line-clamp-2">
              {item.title}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-base font-serif font-bold text-ice">
            ${(item.price_cents / 100).toFixed(2)}
          </span>

          {/* Action button */}
          {isMerch && merch!.fulfillment === 'printful' && onAddToCart && (
            <button
              onClick={() =>
                onAddToCart({
                  id: item.id,
                  title: item.title,
                  price_cents: item.price_cents,
                  image_url: merch!.image_url,
                  qty: 1,
                  chef: merch!.chef
                    ? {
                        id: merch!.chef.id,
                        display_name: merch!.chef.display_name,
                        slug: merch!.chef.slug,
                      }
                    : null,
                })
              }
              className="flex items-center gap-1.5 px-3 py-1.5 bg-signal text-white rounded-lg text-xs font-sans hover:bg-signal/90 transition-colors"
            >
              <ShoppingBag className="w-3 h-3" />
              Add
            </button>
          )}

          {(isMerch && merch!.fulfillment === 'external' && merch!.external_url) && (
            <button
              onClick={() => handleExternalClick(merch!.external_url!)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-raised border border-slate text-ice rounded-lg text-xs font-sans hover:bg-slate transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Shop
            </button>
          )}

          {!isMerch && partner!.product_url && (
            <button
              onClick={() => handleExternalClick(partner!.product_url)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-raised border border-slate text-ice rounded-lg text-xs font-sans hover:bg-slate transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Shop
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
