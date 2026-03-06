import { getLiveStreams, getTrendingVideos, getTrendingChefs, getVideosByCuisine } from "@/lib/data/browse";
import { FilterBar } from "@/components/browse/filter-bar";
import { VideoCard } from "@/components/chef/video-card";
import { ChefCard } from "@/components/chef/chef-card";

interface WatchPageProps {
  searchParams: Promise<{ tab?: string; cuisine?: string; sort?: string }>;
}

export default async function WatchPage({ searchParams }: WatchPageProps) {
  const params = await searchParams;
  const tab = params.tab || "all";
  const cuisine = params.cuisine || "";

  // Fetch data based on filters
  const liveStreams = tab === "live" || tab === "all" ? await getLiveStreams() : [];
  const trendingVideos = tab === "videos" || tab === "all" ? await getTrendingVideos() : [];
  const trendingChefs = tab === "chefs" || tab === "all" ? await getTrendingChefs() : [];

  const cuisineVideos = cuisine ? await getVideosByCuisine(cuisine) : [];

  // Determine what to display
  let content;

  if (tab === "live") {
    content = liveStreams.length > 0 ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {liveStreams.map((video) => (
          <VideoCard
            key={video.id}
            video={video}
            chefName={video.chef?.profile?.display_name || video.chef?.profile?.username}
            chefSlug={video.chef?.slug}
          />
        ))}
      </div>
    ) : (
      <p className="text-center text-mid py-12">No one is live right now. Check back soon!</p>
    );
  } else if (tab === "chefs") {
    content = (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {trendingChefs.map((chef) => (
          <ChefCard key={chef.id} chef={chef} />
        ))}
      </div>
    );
  } else if (tab === "videos") {
    const displayVideos = cuisine ? cuisineVideos : trendingVideos;
    content = (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {displayVideos.map((video) => (
          <VideoCard
            key={video.id}
            video={video}
            chefName={video.chef?.profile?.display_name || video.chef?.profile?.username}
            chefSlug={video.chef?.slug}
          />
        ))}
      </div>
    );
  } else {
    // "all" - mixed content
    content = (
      <div className="space-y-12">
        {liveStreams.length > 0 && (
          <section>
            <h2 className="text-2xl font-serif font-bold mb-6">Live Now</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {liveStreams.slice(0, 8).map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  chefName={video.chef?.profile?.display_name || video.chef?.profile?.username}
                  chefSlug={video.chef?.slug}
                />
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-2xl font-serif font-bold mb-6">Trending Chefs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingChefs.slice(0, 6).map((chef) => (
              <ChefCard key={chef.id} chef={chef} />
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-serif font-bold mb-6">Trending Videos</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {trendingVideos.slice(0, 8).map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                chefName={video.chef?.profile?.display_name || video.chef?.profile?.username}
                chefSlug={video.chef?.slug}
              />
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-deep to-bg border-b border-raised">
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-5xl md:text-6xl font-serif font-bold mb-4">
            Watch Live. Learn. Cook.
          </h1>
          <p className="text-xl text-mid max-w-2xl mx-auto">
            Discover talented chefs, watch live cooking sessions, and master new techniques.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <FilterBar />

      {/* Content */}
      <div className="container mx-auto px-4 py-12">{content}</div>
    </div>
  );
}
