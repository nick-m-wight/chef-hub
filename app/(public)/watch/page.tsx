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

  const liveStreams = tab === "live" || tab === "all" ? await getLiveStreams() : [];
  const trendingVideos = tab === "videos" || tab === "all" ? await getTrendingVideos() : [];
  const trendingChefs = tab === "chefs" || tab === "all" ? await getTrendingChefs() : [];
  const cuisineVideos = cuisine ? await getVideosByCuisine(cuisine) : [];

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
      <EmptyStage message="No one is performing right now. Check back soon." />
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
    content = (
      <div className="space-y-16">
        {liveStreams.length > 0 && (
          <section>
            <SectionHeader icon="🔴" label="Live Now" sub="Performing this moment" hot />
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
          <SectionHeader icon="⚔️" label="Guild Champions" sub="Most followed chefs" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingChefs.slice(0, 6).map((chef) => (
              <ChefCard key={chef.id} chef={chef} />
            ))}
          </div>
        </section>

        <section>
          <SectionHeader icon="🔥" label="Trending on the Stage" sub="Most watched this week" />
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
    <div className="min-h-screen bg-bg">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-b from-deep to-bg border-b border-quest-gold/15">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,168,76,0.06)_0%,transparent_60%)] pointer-events-none" />
        <div className="container mx-auto px-4 py-14 text-center relative">
          <p className="font-mono text-xs text-quest-gold tracking-widest uppercase mb-3">
            ⚔ &nbsp;The Stage
          </p>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-ice mb-4 leading-tight">
            Watch. Learn. Cook.
          </h1>
          <p className="text-lg text-mid max-w-xl mx-auto font-sans">
            Live performances, master techniques, and the chefs who are changing how the world eats.
          </p>
          <div className="mt-6 flex items-center justify-center gap-6">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-quest-gold/40" />
            <span className="font-mono text-xs text-quest-gold/50 tracking-widest">THE HEARTH</span>
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-quest-gold/40" />
          </div>
        </div>
      </div>

      <FilterBar />

      <div className="container mx-auto px-4 py-12">{content}</div>
    </div>
  );
}

function SectionHeader({ icon, label, sub, hot }: { icon: string; label: string; sub: string; hot?: boolean }) {
  return (
    <div className="flex items-center gap-3 mb-8">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-base
        ${hot ? 'bg-red/15 border border-red/30' : 'bg-quest-gold/10 border border-quest-gold/25'}`}>
        {icon}
      </div>
      <div>
        <h2 className="text-xl font-serif font-bold text-ice leading-none">{label}</h2>
        <p className="font-mono text-xs text-mid mt-0.5">{sub}</p>
      </div>
      <div className="flex-1 h-px bg-gradient-to-r from-quest-gold/20 to-transparent ml-2" />
    </div>
  );
}

function EmptyStage({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="text-4xl mb-4 opacity-30">🎬</div>
      <p className="text-mid font-sans text-base">{message}</p>
    </div>
  );
}
