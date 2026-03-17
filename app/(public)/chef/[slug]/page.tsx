import { notFound } from "next/navigation";
import { getChefBySlug, getChefVideos, getChefStats } from "@/lib/data/chefs";
import { Avatar, Badge } from "@/components/ui";
import { VideoCard } from "@/components/chef/video-card";
import { ChefProfileActions } from "@/components/chef/chef-profile-actions";
import { formatCurrency, formatNumber } from "@/lib/utils/slug";
import { MapPin, Star, Users, Check } from "lucide-react";
import type { Tables } from "@/types/database";

interface ChefProfilePageProps {
  params: Promise<{ slug: string }>;
}

type VideoRow = Tables<"videos">;

export default async function ChefProfilePage({ params }: ChefProfilePageProps) {
  const { slug } = await params;
  const chefRaw = await getChefBySlug(slug);

  if (!chefRaw) {
    notFound();
  }

  // Cast to typed shape — FK join types aren't in auto-gen yet
  const chef = chefRaw as unknown as {
    id: string;
    slug: string;
    tagline: string | null;
    location: string | null;
    base_rate: number | null;
    is_verified: boolean | null;
    cuisines: string[] | null;
    stripe_account_id: string | null;
    servsafe_verified: boolean | null;
    profile: {
      display_name: string | null;
      username: string;
      avatar_url: string | null;
      bio: string | null;
    } | null;
  };

  const videosRaw = await getChefVideos(chef.id);
  const videos = videosRaw as unknown as VideoRow[];
  const stats = await getChefStats(chef.id);

  const displayName =
    chef.profile?.display_name || chef.profile?.username || "Chef";

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-b from-deep to-bg border-b border-raised">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row items-start gap-8">
            {/* Avatar */}
            <Avatar
              src={chef.profile?.avatar_url ?? null}
              alt={displayName}
              size="xl"
              className="ring-4 ring-signal/20"
            />

            {/* Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-4xl md:text-5xl font-serif font-bold mb-2">
                    {displayName}
                  </h1>
                  {chef.tagline && (
                    <p className="text-xl text-mid italic font-serif">{chef.tagline}</p>
                  )}
                </div>
                {chef.is_verified && (
                  <Badge variant="feature" className="flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    Verified
                  </Badge>
                )}
              </div>

              {chef.location && (
                <div className="flex items-center gap-2 text-mid mb-4">
                  <MapPin className="w-4 h-4" />
                  <span>{chef.location}</span>
                </div>
              )}

              {/* Stats */}
              <div className="flex items-center gap-6 mb-6">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-signal" />
                  <span className="font-medium">
                    {formatNumber((stats.follower_count as number) ?? 0)}
                  </span>
                  <span className="text-mid">followers</span>
                </div>
                {stats.rating && (
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber fill-amber" />
                    <span className="font-medium">
                      {(stats.rating as number).toFixed(1)}
                    </span>
                    <span className="text-mid">
                      ({stats.total_reviews as number} reviews)
                    </span>
                  </div>
                )}
              </div>

              {/* Cuisines */}
              {chef.cuisines && chef.cuisines.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {chef.cuisines.map((cuisine) => (
                    <Badge key={cuisine} variant="cuisine">{cuisine}</Badge>
                  ))}
                </div>
              )}

              {/* Actions — Follow / Subscribe / Tip */}
              <ChefProfileActions
                chefId={chef.id}
                chefName={displayName}
                chefStripeAccountId={chef.stripe_account_id}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Content Sections */}
      <div className="container mx-auto px-4 py-12">
        {/* Videos Section */}
        <section className="mb-12">
          <h2 className="text-3xl font-serif font-bold mb-6">Videos</h2>
          {videos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {videos.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          ) : (
            <p className="text-mid">No videos yet.</p>
          )}
        </section>

        {/* About Section */}
        <section>
          <h2 className="text-3xl font-serif font-bold mb-6">About</h2>
          <div className="bg-panel rounded-lg border border-raised p-8 space-y-6">
            {chef.profile?.bio && (
              <div>
                <h3 className="font-medium mb-2">Bio</h3>
                <p className="text-mid leading-relaxed">{chef.profile.bio}</p>
              </div>
            )}

            {chef.base_rate && chef.base_rate > 0 && (
              <div>
                <h3 className="font-medium mb-2">Private Dining Rate</h3>
                <p className="text-2xl font-serif text-signal">
                  {formatCurrency(chef.base_rate)}
                  <span className="text-sm text-mid font-sans">/hour</span>
                </p>
              </div>
            )}

            {chef.servsafe_verified && (
              <div className="flex items-center gap-2 text-green">
                <Check className="w-5 h-5" />
                <span>ServSafe Certified</span>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
