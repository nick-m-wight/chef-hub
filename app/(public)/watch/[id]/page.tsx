import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";
import { checkVideoAccess } from "@/lib/data/access";
import { VideoPlayerArea } from "@/components/stream/video-player-area";
import { Badge, Button, LikeButton } from "@/components/ui";
import { ChefProfileActions } from "@/components/chef/chef-profile-actions";
import { LiveChat } from "@/components/watch/live-chat";
import Link from "next/link";
import { Calendar, Eye, ShoppingBag, Pencil } from "lucide-react";
import { formatNumber } from "@/lib/utils/slug";

interface VideoPageProps {
  params: Promise<{ id: string }>;
}

type VideoRow = {
  id: string;
  chef_id: string;
  mux_playback_id: string | null;
  title: string;
  description: string | null;
  cuisine: string | null;
  tier: string | null;
  price_cents: number | null;
  is_live: boolean | null;
  view_count: number | null;
  like_count: number | null;
  published_at: string | null;
  chef: {
    id: string;
    slug: string;
    tagline: string | null;
    stripe_account_id: string | null;
    profile: {
      display_name: string | null;
      username: string;
    } | null;
  } | null;
};

export default async function VideoPage({ params }: VideoPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("videos")
    .select(`
      id, chef_id, mux_playback_id, title, description, cuisine, tier,
      price_cents, is_live, view_count, like_count, published_at,
      chef:chefs(id, slug, tagline, stripe_account_id, profile:profiles!chefs_id_fkey(display_name, username))
    `)
    .eq("id", id)
    .single();

  if (error || !data) notFound();

  const video = data as unknown as VideoRow;
  const user = await getCurrentUser();
  const isOwner = user?.id === video.chef_id;
  const isLive = video.is_live ?? false;

  const [access, followData, likeData] = await Promise.all([
    checkVideoAccess(video.id, video.tier, video.price_cents, video.chef_id, user?.id),
    user && !isOwner
      ? supabase.from("follows").select("viewer_id").eq("viewer_id", user.id).eq("chef_id", video.chef_id).maybeSingle()
      : Promise.resolve({ data: null }),
    user
      ? supabase.from("likes").select("user_id").eq("user_id", user.id).eq("target_type", "video").eq("target_id", video.id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const isFollowing = !!followData.data;
  const isLiked = !!likeData.data;

  const chefName =
    video.chef?.profile?.display_name ||
    video.chef?.profile?.username ||
    "Chef";

  const tierVariant: Record<string, "signature" | "tasting" | "feature" | "reserved"> = {
    signature: "signature",
    tasting: "tasting",
    feature: "feature",
    reserved: "reserved",
  };

  const player = (
    <VideoPlayerArea
      playbackId={video.mux_playback_id}
      isLive={isLive}
      title={video.title}
      hasAccess={access.hasAccess}
      tier={video.tier}
      chefId={video.chef_id}
      chefName={chefName}
      chefStripeAccountId={video.chef?.stripe_account_id ?? null}
      videoId={video.id}
      priceCents={access.priceCents}
    />
  );

  const metaRow = (
    <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
      <div className="flex items-center gap-4 text-mid flex-wrap">
        <Link href={`/chef/${video.chef?.slug}`} className="hover:text-ice transition-colors">
          {chefName}
        </Link>
        <span>•</span>
        <div className="flex items-center gap-1">
          <Eye className="w-4 h-4" />
          <span>{formatNumber(video.view_count ?? 0)} views</span>
        </div>
        {video.published_at && (
          <>
            <span>•</span>
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{new Date(video.published_at).toLocaleDateString()}</span>
            </div>
          </>
        )}
      </div>

      {video.chef?.slug && (
        <Link
          href={`/chef/${video.chef.slug}/shop?from=${video.id}${video.mux_playback_id ? `&pb=${video.mux_playback_id}` : ""}${isLive ? `&live=1` : ""}`}
          className="flex items-center gap-1.5 text-sm text-mid hover:text-ice transition-colors"
        >
          <ShoppingBag className="w-4 h-4" />
          Shop
        </Link>
      )}

      <LikeButton
        targetType="video"
        targetId={video.id}
        initialCount={video.like_count ?? 0}
        initialLiked={isLiked}
        isAuthed={!!user}
      />

      {!isOwner && (
        <ChefProfileActions
          chefId={video.chef_id}
          chefName={chefName}
          chefStripeAccountId={video.chef?.stripe_account_id ?? (process.env.NODE_ENV !== "production" && process.env.DEV_BYPASS_AUTH === "true" ? "acct_dev_fake_stripe" : null)}
          isFollowing={isFollowing}
        />
      )}
    </div>
  );

  const badges = (
    <div className="flex flex-wrap items-center gap-2 mb-3">
      {isLive && <Badge variant="live">LIVE</Badge>}
      {video.cuisine && <Badge variant="cuisine">{video.cuisine}</Badge>}
      {video.tier && video.tier !== "free" && tierVariant[video.tier] && (
        <Badge variant={tierVariant[video.tier]}>{video.tier}</Badge>
      )}
    </div>
  );

  return (
    <div className="min-h-screen">
      {isOwner && (
        <div className="bg-raised border-b border-slate flex items-center justify-between px-5 py-2">
          <span className="text-xs font-mono text-muted">Previewing as viewer</span>
          <Link
            href={`/studio/videos/${video.id}/edit`}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-signal hover:text-sky transition-colors"
          >
            <Pencil className="w-3 h-3" />
            Edit video
          </Link>
        </div>
      )}
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {isLive ? (
          /* ── Live layout: player + chat side by side ── */
          <div className="flex flex-col lg:grid lg:grid-cols-[1fr_360px] lg:gap-6 gap-4">
            {/* Left — player + info */}
            <div className="min-w-0">
              <div className="mb-4">{player}</div>
              {badges}
              <h1 className="text-3xl font-serif font-bold mb-3">{video.title}</h1>
              {metaRow}
              {video.description && (
                <div className="bg-panel rounded-lg border border-raised p-5 mt-4">
                  <p className="text-mid leading-relaxed text-sm">{video.description}</p>
                </div>
              )}
            </div>

            {/* Right — chat (sticky on desktop) */}
            <div className="lg:sticky lg:top-4 lg:h-[calc(100vh-5rem)]">
              <LiveChat
                videoId={video.id}
                chefId={video.chef_id}
                viewerUsername={user?.profile?.username ?? null}
                isChef={isOwner}
              />
            </div>
          </div>
        ) : (
          /* ── VOD layout: player full width, info below ── */
          <div>
            <div className="mb-8">{player}</div>
            <div className="space-y-6">
              <div>
                {badges}
                <h1 className="text-4xl font-serif font-bold mb-3">{video.title}</h1>
                {metaRow}
              </div>

              {video.description && (
                <div className="bg-panel rounded-lg border border-raised p-6">
                  <h2 className="font-semibold mb-2">About this video</h2>
                  <p className="text-mid leading-relaxed">{video.description}</p>
                </div>
              )}

              <div className="bg-panel rounded-lg border border-raised p-6">
                <h2 className="font-semibold mb-4">About the Chef</h2>
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    <h3 className="font-serif text-xl font-semibold mb-2">{chefName}</h3>
                    {video.chef?.tagline && (
                      <p className="text-mid italic mb-3">{video.chef.tagline}</p>
                    )}
                    <div className="flex gap-2 flex-wrap">
                      <Link href={`/chef/${video.chef?.slug}`}>
                        <Button variant="primary" size="sm">View Profile</Button>
                      </Link>
                      <Link href={`/chef/${video.chef?.slug}/shop?from=${video.id}${video.mux_playback_id ? `&pb=${video.mux_playback_id}` : ""}${isLive ? "&live=1" : ""}`}>
                        <Button variant="secondary" size="sm">
                          <ShoppingBag className="w-3.5 h-3.5 mr-1.5" />
                          Shop
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
