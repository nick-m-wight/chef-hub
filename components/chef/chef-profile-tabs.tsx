"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Clock, Users, Lock, ShoppingBag, ExternalLink, Plus, CalendarDays, ChefHat, UtensilsCrossed, Star, Instagram, Youtube, Heart } from "lucide-react"
import { Badge, LikeButton } from "@/components/ui"
import { VideoCard } from "./video-card"
import { ProfileUploadSheet } from "./profile-upload-sheet"
import { CartDrawer } from "@/components/shop/cart-drawer"
import { BookingRequestModal } from "./booking-request-modal"
import type { CartItem } from "@/components/shop/cart-drawer"
import type { Tables } from "@/types/database"

type Video   = Tables<"videos">
type Recipe  = Awaited<ReturnType<typeof import("@/lib/data/chefs").getChefRecipes>>[number]
type Merch   = Awaited<ReturnType<typeof import("@/lib/data/chefs").getChefMerch>>[number]

type Tab = "videos" | "recipes" | "merch" | "bookings" | "about"

interface ChefProfileTabsProps {
  chefId: string
  chefSlug: string
  displayName: string
  bio: string | null
  baseCents: number | null
  servsafeVerified: boolean
  cuisines: string[] | null
  instagramHandle: string | null
  tiktokHandle: string | null
  youtubeHandle: string | null
  videos: Video[]
  recipes: Recipe[]
  merch: Merch[]
  isOwnProfile: boolean
}

export function ChefProfileTabs({
  chefId,
  chefSlug,
  displayName,
  bio,
  baseCents,
  servsafeVerified,
  cuisines,
  instagramHandle,
  tiktokHandle,
  youtubeHandle,
  videos,
  recipes,
  merch,
  isOwnProfile,
}: ChefProfileTabsProps) {
  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "videos",   label: "Videos",   count: videos.length },
    { id: "recipes",  label: "Recipes",  count: recipes.length },
    { id: "merch",    label: "Merch",    count: merch.length },
    { id: "bookings", label: "Bookings" },
    { id: "about",    label: "About" },
  ]

  const [active, setActive] = useState<Tab>("videos")

  useEffect(() => {
    function handleHash() {
      const hash = window.location.hash.slice(1)
      if (hash === "book" || hash === "bookings") {
        setActive("bookings")
        setBookingOpen(true)
      } else if (hash === "recipes") setActive("recipes")
      else if (hash === "merch") setActive("merch")
      else if (hash === "about") setActive("about")
    }
    handleHash()
    window.addEventListener("hashchange", handleHash)
    return () => window.removeEventListener("hashchange", handleHash)
  }, [])
  const [sheetTab, setSheetTab] = useState<"recipes" | "merch" | "videos" | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [bookingOpen, setBookingOpen] = useState(false)

  const videoList = videos.map(v => ({ id: v.id, title: v.title }))

  function addToCart(item: Omit<CartItem, "qty">) {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { ...item, qty: 1 }]
    })
    setCartOpen(true)
  }

  function updateQty(id: string, qty: number) {
    if (qty <= 0) setCart(prev => prev.filter(i => i.id !== id))
    else setCart(prev => prev.map(i => i.id === id ? { ...i, qty } : i))
  }

  return (
    <div>
      {/* Upload sheet */}
      {sheetTab && (
        <ProfileUploadSheet
          tab={sheetTab}
          videos={videoList}
          onClose={() => setSheetTab(null)}
        />
      )}

      {/* Cart drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={updateQty}
        onClear={() => setCart([])}
      />

      {/* Floating cart button */}
      {cart.length > 0 && !cartOpen && (
        <button
          onClick={() => setCartOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-3 bg-signal text-white rounded-full shadow-lg hover:bg-signal/90 transition-colors font-sans text-sm font-medium"
        >
          <ShoppingBag className="w-4 h-4" />
          {cart.length} item{cart.length > 1 ? "s" : ""} · ${(cart.reduce((s, i) => s + i.price_cents * i.qty, 0) / 100).toFixed(2)}
        </button>
      )}

      {/* Tab bar — pill style, softer */}
      <div className="flex items-center justify-between mb-8 gap-4">
        <div className="flex gap-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActive(tab.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-sans transition-all ${
                active === tab.id
                  ? "bg-raised text-ice"
                  : "text-muted hover:text-mid"
              }`}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className={`ml-1.5 text-xs font-mono ${active === tab.id ? "text-mid" : "text-muted/60"}`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Videos */}
      {active === "videos" && (
        videos.length === 0 ? (
          <EmptyState
            message="No videos published yet."
            onAdd={isOwnProfile ? () => setSheetTab("videos") : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {videos.map(video => (
              <VideoCard key={video.id} video={video} />
            ))}
            {isOwnProfile && <AddCard onClick={() => setSheetTab("videos")} label="Go Live / Upload" />}
          </div>
        )
      )}

      {/* Recipes */}
      {active === "recipes" && (
        recipes.length === 0 ? (
          <EmptyState
            message="No recipes published yet."
            onAdd={isOwnProfile ? () => setSheetTab("recipes") : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recipes.map(recipe => (
              <RecipeCard key={recipe.id} recipe={recipe} chefSlug={chefSlug} />
            ))}
            {isOwnProfile && <AddCard onClick={() => setSheetTab("recipes")} label="Add recipe" />}
          </div>
        )
      )}

      {/* Merch */}
      {active === "merch" && (
        merch.length === 0 ? (
          <EmptyState
            message="No merch listed yet."
            onAdd={isOwnProfile ? () => setSheetTab("merch") : undefined}
          />
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {merch.map(item => (
                <MerchCard key={item.id} item={item} chefId={chefId} displayName={displayName} onAddToCart={addToCart} />
              ))}
              {isOwnProfile && <AddCard onClick={() => setSheetTab("merch")} label="Add product" />}
            </div>
          </div>
        )
      )}

      {/* Bookings */}
      {active === "bookings" && (
        <BookingsPanel
          displayName={displayName}
          baseCents={baseCents}
          servsafeVerified={servsafeVerified}
          cuisines={cuisines}
          isOwnProfile={isOwnProfile}
          onBook={() => setBookingOpen(true)}
        />
      )}

      <BookingRequestModal
        chefId={chefId}
        chefName={displayName}
        baseRateCents={baseCents ?? 0}
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
      />

      {/* About */}
      {active === "about" && (
        <div className="max-w-xl space-y-8">
          {bio && (
            <section>
              <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">Bio</p>
              <p className="text-mid leading-relaxed">{bio}</p>
            </section>
          )}

          {cuisines && cuisines.length > 0 && (
            <section>
              <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">Cuisines</p>
              <div className="flex flex-wrap gap-2">
                {cuisines.map(c => <Badge key={c} variant="cuisine">{c}</Badge>)}
              </div>
            </section>
          )}

          {baseCents && baseCents > 0 && (
            <section>
              <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">Private Dining</p>
              <p className="text-3xl font-serif text-ice font-bold">
                ${(baseCents / 100).toFixed(0)}
                <span className="text-base text-muted font-sans font-normal ml-1">/hr</span>
              </p>
              <p className="text-muted text-sm mt-1">
                Book {displayName} for an in-home dining experience.
              </p>
            </section>
          )}

          {servsafeVerified && (
            <div className="inline-flex items-center gap-2 text-green text-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              ServSafe Certified
            </div>
          )}

          {(instagramHandle || tiktokHandle || youtubeHandle) && (
            <section>
              <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">Follow along</p>
              <div className="flex flex-col gap-2">
                {instagramHandle && (
                  <a
                    href={`https://instagram.com/${instagramHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 text-sm text-mid hover:text-ice transition-colors w-fit"
                  >
                    <Instagram className="w-4 h-4 shrink-0" />
                    @{instagramHandle}
                  </a>
                )}
                {tiktokHandle && (
                  <a
                    href={`https://tiktok.com/@${tiktokHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 text-sm text-mid hover:text-ice transition-colors w-fit"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.87a8.18 8.18 0 0 0 4.78 1.52V7a4.85 4.85 0 0 1-1.01-.31z"/></svg>
                    @{tiktokHandle}
                  </a>
                )}
                {youtubeHandle && (
                  <a
                    href={`https://youtube.com/@${youtubeHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 text-sm text-mid hover:text-ice transition-colors w-fit"
                  >
                    <Youtube className="w-4 h-4 shrink-0" />
                    @{youtubeHandle}
                  </a>
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}


function BookingsPanel({
  displayName,
  baseCents,
  servsafeVerified,
  cuisines,
  isOwnProfile,
  onBook,
}: {
  displayName: string
  baseCents: number | null
  servsafeVerified: boolean
  cuisines: string[] | null
  isOwnProfile: boolean
  onBook?: () => void
}) {
  const perks = [
    { icon: ChefHat, label: "Private in-home dining experience" },
    { icon: UtensilsCrossed, label: "Custom menu tailored to your preferences" },
    { icon: Star, label: "Professional chef — background checked & verified" },
  ]

  return (
    <div className="max-w-2xl space-y-8">
      {/* Rate card */}
      <div className="flex items-end gap-3 p-6 rounded-2xl bg-panel border border-raised">
        <div>
          <p className="text-xs font-mono text-muted uppercase tracking-wider mb-1">Starting rate</p>
          {baseCents && baseCents > 0 ? (
            <p className="text-5xl font-serif font-bold text-ice leading-none">
              ${(baseCents / 100).toFixed(0)}
            </p>
          ) : (
            <p className="text-2xl font-serif font-bold text-mid leading-none">Contact for pricing</p>
          )}
          <p className="text-muted text-sm mt-1">per hour · ingredients billed separately</p>
        </div>
        {servsafeVerified && (
          <div className="ml-auto flex items-center gap-1.5 text-green text-xs font-mono shrink-0 mb-1">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            ServSafe Certified
          </div>
        )}
      </div>

      {/* What's included */}
      <div>
        <p className="text-xs font-mono text-muted uppercase tracking-wider mb-4">What's included</p>
        <ul className="space-y-3">
          {perks.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-3 text-sm text-mid">
              <div className="w-7 h-7 rounded-lg bg-raised flex items-center justify-center shrink-0">
                <Icon className="w-3.5 h-3.5 text-signal" />
              </div>
              {label}
            </li>
          ))}
        </ul>
      </div>

      {/* Cuisines */}
      {cuisines && cuisines.length > 0 && (
        <div>
          <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">Specialties</p>
          <div className="flex flex-wrap gap-2">
            {cuisines.map(c => <Badge key={c} variant="cuisine">{c}</Badge>)}
          </div>
        </div>
      )}

      {/* CTA */}
      {!isOwnProfile && (
        <button
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-green text-bg rounded-xl text-sm font-sans font-medium hover:bg-green/90 transition-colors"
          onClick={() => onBook?.()}
        >
          <CalendarDays className="w-4 h-4" />
          Request a booking with {displayName}
        </button>
      )}
    </div>
  )
}

function EmptyState({ message, onAdd }: { message: string; onAdd?: () => void }) {
  return (
    <div className="py-16 text-center space-y-3">
      <p className="text-muted text-sm">{message}</p>
      {onAdd && (
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-1.5 text-signal text-sm hover:text-sky transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add one
        </button>
      )}
    </div>
  )
}

function AddCard({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-raised hover:border-slate hover:bg-raised/40 transition-colors aspect-video text-muted hover:text-mid group"
    >
      <Plus className="w-5 h-5 group-hover:text-signal transition-colors" />
      <span className="text-xs font-sans">{label}</span>
    </button>
  )
}

function RecipeCard({ recipe, chefSlug }: { recipe: Recipe; chefSlug: string; isAuthed?: boolean; isLiked?: boolean }) {
  const isLocked = recipe.access !== "free"
  const totalMins = (recipe.prep_time_mins ?? 0) + (recipe.cook_time_mins ?? 0)
  const imageUrl = (recipe as unknown as { image_url?: string | null }).image_url ?? null
  const likeCount = (recipe as unknown as { like_count?: number }).like_count ?? 0
  const href = isLocked ? `/chef/${chefSlug}` : `/recipes/${recipe.id}`

  return (
    <div className="group flex flex-col rounded-2xl overflow-hidden bg-panel border border-raised hover:border-slate transition-colors">
      {/* Thumbnail */}
      <Link href={href} className="block aspect-video bg-raised overflow-hidden relative">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={recipe.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-raised to-slate">
            <UtensilsCrossed className="w-8 h-8 text-muted/40" />
          </div>
        )}
        {isLocked && (
          <div className="absolute inset-0 flex items-center justify-center bg-bg/50 backdrop-blur-[2px]">
            <Lock className="w-5 h-5 text-ice/70" />
          </div>
        )}
      </Link>

      <div className="p-4 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <Link href={href} className="flex-1 min-w-0">
            <h3 className="font-serif text-base text-ice leading-snug group-hover:text-signal transition-colors line-clamp-2">
              {recipe.title}
            </h3>
          </Link>
          {likeCount > 0 && (
            <div className="shrink-0 pt-0.5">
              <LikeButton targetType="recipe" targetId={recipe.id} initialCount={likeCount} initialLiked={false} isAuthed={false} readOnly />
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs text-muted flex-wrap">
          {recipe.cuisine && <span className="font-mono">{recipe.cuisine}</span>}
          {totalMins > 0 && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {totalMins} min
            </span>
          )}
          {recipe.servings && (
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              Serves {recipe.servings}
            </span>
          )}
        </div>

        {recipe.tags && recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {recipe.tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-[10px] font-mono px-1.5 py-0.5 bg-raised rounded text-muted">
                {tag}
              </span>
            ))}
          </div>
        )}

        {isLocked && (
          <p className="text-[11px] text-muted">
            {recipe.access === "subscribers" ? "Subscribers only" : `$${((recipe.price_cents ?? 0) / 100).toFixed(2)}`}
          </p>
        )}
      </div>
    </div>
  )
}

function MerchCard({
  item,
  chefId,
  displayName,
  onAddToCart,
}: {
  item: Merch
  chefId: string
  displayName: string
  onAddToCart: (item: Omit<CartItem, "qty">) => void
}) {
  const isExternal = !!item.external_url

  return (
    <div className="group flex flex-col rounded-2xl overflow-hidden bg-panel hover:bg-raised transition-colors">
      {/* Thumbnail */}
      <div className="aspect-square overflow-hidden bg-raised">
        {item.image_urls?.[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image_urls[0]}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag className="w-8 h-8 text-muted" />
          </div>
        )}
      </div>

      {/* Info + action */}
      <div className="p-3 space-y-2">
        <div>
          <p className="text-[10px] font-mono text-signal">{displayName}</p>
          <div className="flex items-start justify-between gap-1">
            <p className="text-sm text-ice font-medium truncate">{item.title}</p>
            {(item.like_count ?? 0) > 0 && (
              <div className="flex items-center gap-0.5 text-muted shrink-0">
                <Heart className="w-3 h-3" />
                <span className="font-mono text-[10px]">{item.like_count}</span>
              </div>
            )}
          </div>
          <p className="text-sm font-serif text-ice mt-0.5">${(item.price_cents / 100).toFixed(2)}</p>
        </div>

        {isExternal ? (
          <a
            href={item.external_url!}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg border border-raised text-mid hover:text-ice hover:border-slate text-xs font-sans transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            Visit store
          </a>
        ) : (
          <button
            onClick={() => onAddToCart({
              id: item.id,
              title: item.title,
              price_cents: item.price_cents,
              image_url: item.image_urls?.[0] ?? null,
              chef: { id: chefId, display_name: displayName, slug: "" },
            })}
            className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg bg-signal/10 border border-signal/30 text-signal hover:bg-signal/20 text-xs font-sans transition-colors"
          >
            <Plus className="w-3 h-3" />
            Add to cart
          </button>
        )}
      </div>
    </div>
  )
}
