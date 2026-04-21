export const dynamic = 'force-dynamic'

import { notFound } from "next/navigation"
import { getChefBySlug, getChefVideos, getChefRecipes, getChefMerch } from "@/lib/data/chefs"
import { getCurrentUser } from "@/lib/auth/utils"
import { createClient } from "@/lib/supabase/server"
import { Avatar, Badge } from "@/components/ui"
import { ChefProfileActions } from "@/components/chef/chef-profile-actions"
import { ChefProfileTabs } from "@/components/chef/chef-profile-tabs"
import { BookButton } from "@/components/chef/book-button"
import { formatNumber } from "@/lib/utils/slug"
import { MapPin, Star, Check, Radio } from "lucide-react"
import type { Tables } from "@/types/database"

interface ChefProfilePageProps {
  params: Promise<{ slug: string }>
}

type VideoRow = Tables<"videos">

export async function generateMetadata({ params }: ChefProfilePageProps) {
  const { slug } = await params
  const chef = await getChefBySlug(slug)
  if (!chef) return {}
  const profile = chef.profile as unknown as { display_name: string | null; username: string }
  const name = profile?.display_name ?? profile?.username ?? "Chef"
  return {
    title: `${name} — ChefHub`,
    description: (chef as unknown as { tagline: string | null }).tagline ?? `Watch ${name} cook on ChefHub.`,
  }
}

export default async function ChefProfilePage({ params }: ChefProfilePageProps) {
  const { slug } = await params
  const chefRaw = await getChefBySlug(slug)
  if (!chefRaw) notFound()

  const chef = chefRaw as unknown as {
    id: string
    slug: string
    tagline: string | null
    location: string | null
    stream_schedule: string | null
    instagram_handle: string | null
    tiktok_handle: string | null
    youtube_handle: string | null
    base_rate: number | null
    is_verified: boolean
    cuisines: string[] | null
    stripe_account_id: string | null
    servsafe_verified: boolean
    rating: number | null
    total_reviews: number
    follower_count: number
    profile: {
      display_name: string | null
      username: string
      avatar_url: string | null
      bio: string | null
    } | null
  }

  const [videos, recipes, merch, user] = await Promise.all([
    getChefVideos(chef.id) as Promise<VideoRow[]>,
    getChefRecipes(chef.id),
    getChefMerch(chef.id, 4),
    getCurrentUser(),
  ])

  let isFollowing = false
  if (user && user.id !== chef.id) {
    const supabase = await createClient()
    const { data } = await supabase
      .from("follows")
      .select("viewer_id")
      .eq("viewer_id", user.id)
      .eq("chef_id", chef.id)
      .maybeSingle()
    isFollowing = !!data
  }

  const isOwnProfile = user?.id === chef.id
  const displayName = chef.profile?.display_name ?? chef.profile?.username ?? "Chef"
  const totalViews = videos.reduce((sum, v) => sum + (v.view_count ?? 0), 0)
  const liveVideo = videos.find(v => v.is_live)

  return (
    <div className="min-h-screen">
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden">
        {/* Layered gradient — warm top, fades to page bg */}
        <div className="absolute inset-0 bg-gradient-to-b from-deep via-deep/80 to-bg pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-br from-amber/[0.04] via-transparent to-signal/[0.04] pointer-events-none" />

        <div className="container mx-auto px-6 pt-14 pb-16 max-w-6xl relative">
          <div className="flex flex-col sm:flex-row items-start gap-10">
            {/* Avatar — live ring pulses red when streaming */}
            <div className="shrink-0 relative">
              <Avatar
                src={chef.profile?.avatar_url ?? null}
                alt={displayName}
                size="2xl"
                className={liveVideo
                  ? "ring-4 ring-red shadow-[0_12px_48px_rgba(255,51,85,0.4)] animate-pulse"
                  : "ring-4 ring-white/10 shadow-[0_12px_48px_rgba(0,0,0,0.6)]"
                }
              />
              {liveVideo && (
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-red text-white text-[10px] font-mono font-bold uppercase rounded-full tracking-widest shadow-md">
                  Live
                </span>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0 pt-2">
              <div className="flex items-start gap-3 mb-1 flex-wrap">
                <h1 className="text-5xl md:text-6xl font-serif font-bold text-ice leading-none tracking-tight">
                  {displayName}
                </h1>
                {chef.is_verified && (
                  <span className="mt-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-signal/10 text-signal text-xs font-mono">
                    <Check className="w-3 h-3" />
                    Verified
                  </span>
                )}
                {liveVideo && (
                  <span className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red/15 text-red text-xs font-mono font-bold animate-pulse">
                    <Radio className="w-3 h-3" />
                    Live Now
                  </span>
                )}
              </div>

              {chef.tagline && (
                <p className="text-lg text-mid/80 italic font-serif mt-2 mb-4">{chef.tagline}</p>
              )}

              {/* Location + stream schedule + cuisines inline */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-5">
                {chef.location && (
                  <span className="flex items-center gap-1.5 text-muted text-sm">
                    <MapPin className="w-3.5 h-3.5" />
                    {chef.location}
                  </span>
                )}
                {chef.stream_schedule && (
                  <span className="flex items-center gap-1.5 text-muted text-sm">
                    <Radio className="w-3.5 h-3.5" />
                    {chef.stream_schedule}
                  </span>
                )}
                {chef.cuisines && chef.cuisines.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {chef.cuisines.map(c => (
                      <Badge key={c} variant="cuisine">{c}</Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Stats — inline prose style */}
              <p className="text-sm text-muted mb-6 flex flex-wrap items-center gap-x-2">
                <span className="text-ice font-medium">{formatNumber(chef.follower_count)}</span>
                <span>followers</span>
                <span className="text-raised">·</span>
                <span className="text-ice font-medium">{videos.length}</span>
                <span>videos</span>
                <span className="text-raised">·</span>
                <span className="text-ice font-medium">{formatNumber(totalViews)}</span>
                <span>views</span>
                {chef.rating && (
                  <>
                    <span className="text-raised">·</span>
                    <span className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber text-amber" />
                      <span className="text-ice font-medium">{chef.rating.toFixed(1)}</span>
                      <span className="text-muted">({chef.total_reviews})</span>
                    </span>
                  </>
                )}
              </p>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3">
                {liveVideo && (
                  <a
                    href={`/watch/${liveVideo.id}`}
                    className="inline-flex items-center gap-2 px-5 py-2 bg-red text-white rounded-full text-sm font-sans font-semibold hover:bg-red/90 transition-colors shadow-[0_0_20px_rgba(255,51,85,0.3)]"
                  >
                    <Radio className="w-4 h-4" />
                    Watch Live
                  </a>
                )}
                {!isOwnProfile && (
                  <ChefProfileActions
                    chefId={chef.id}
                    chefName={displayName}
                    chefStripeAccountId={chef.stripe_account_id ?? (process.env.NODE_ENV !== "production" && process.env.DEV_BYPASS_AUTH === "true" ? "acct_dev_fake_stripe" : null)}
                    isFollowing={isFollowing}
                  />
                )}
                {!isOwnProfile && (
                  <BookButton
                    chefId={chef.id}
                    chefName={displayName}
                    baseRateCents={chef.base_rate}
                  />
                )}
                {isOwnProfile && (
                  <a
                    href="/studio"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-signal/10 border border-signal/25 text-signal rounded-full text-sm font-sans hover:bg-signal/20 transition-colors"
                  >
                    Go to Studio
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Soft divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-raised to-transparent" />

      {/* ── Tabs ─────────────────────────────────────────────────────── */}
      <div className="container mx-auto px-6 py-10 max-w-6xl">
        <ChefProfileTabs
          chefId={chef.id}
          chefSlug={chef.slug}
          displayName={displayName}
          bio={chef.profile?.bio ?? null}
          baseCents={chef.base_rate}
          servsafeVerified={chef.servsafe_verified}
          cuisines={chef.cuisines}
          instagramHandle={chef.instagram_handle}
          tiktokHandle={chef.tiktok_handle}
          youtubeHandle={chef.youtube_handle}
          videos={videos}
          recipes={recipes}
          merch={merch}
          isOwnProfile={isOwnProfile}
        />
      </div>
    </div>
  )
}
