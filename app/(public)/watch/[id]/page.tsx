import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";
import { checkVideoAccess } from "@/lib/data/access";
import { VideoPlayerArea } from "@/components/stream/video-player-area";
import { Badge, Button } from "@/components/ui";
import { WatchActions } from "@/components/watch/watch-actions";
import Link from "next/link";
import { Calendar, Eye } from "lucide-react";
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
      price_cents, is_live, view_count, published_at,
      chef:chefs(id, slug, tagline, stripe_account_id, profile:profiles!chefs_id_fkey(display_name, username))
    `)
    .eq("id", id)
    .single();

  if (error || !data) {
    notFound();
  }

  const video = data as unknown as VideoRow;
  const user = await getCurrentUser();

  const access = await checkVideoAccess(
    video.id,
    video.tier,
    video.price_cents,
    video.chef_id,
    user?.id,
  );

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

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Video Player */}
        <div className="mb-8">
          <VideoPlayerArea
            playbackId={video.mux_playback_id}
            isLive={video.is_live ?? false}
            title={video.title}
            hasAccess={access.hasAccess}
            tier={video.tier}
            chefId={video.chef_id}
            chefName={chefName}
            chefStripeAccountId={video.chef?.stripe_account_id ?? null}
            videoId={video.id}
            priceCents={access.priceCents}
          />
        </div>

        {/* Video Info */}
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {video.is_live && <Badge variant="live">LIVE</Badge>}
              {video.cuisine && <Badge variant="cuisine">{video.cuisine}</Badge>}
              {video.tier && video.tier !== "free" && tierVariant[video.tier] && (
                <Badge variant={tierVariant[video.tier]}>{video.tier}</Badge>
              )}
            </div>

            <h1 className="text-4xl font-serif font-bold mb-3">{video.title}</h1>

            <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
              <div className="flex items-center gap-4 text-mid flex-wrap">
                <Link
                  href={`/chef/${video.chef?.slug}`}
                  className="hover:text-ice transition-colors"
                >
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

              <WatchActions
                chefId={video.chef_id}
                chefName={chefName}
                chefStripeAccountId={video.chef?.stripe_account_id ?? null}
                isOwner={user?.id === video.chef_id}
                isLoggedIn={!!user}
              />
            </div>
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
                <Link href={`/chef/${video.chef?.slug}`}>
                  <Button variant="primary" size="sm">View Profile</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
