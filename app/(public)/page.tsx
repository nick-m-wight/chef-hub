import { Button, Carousel } from "@/components/ui";
import { getLiveStreams, getFeaturedChefs } from "@/lib/data/browse";
import { VideoCard } from "@/components/chef/video-card";
import { ChefCard } from "@/components/chef/chef-card";
import Link from "next/link";
import { Play, Heart, Calendar, Scale, Trophy, ArrowRight } from "lucide-react";

export default async function HomePage() {
  const liveStreams = await getLiveStreams(10);
  const featuredChefs = await getFeaturedChefs(8);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-deep via-bg to-bg py-24 md:py-36 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(91,143,239,0.08),transparent_70%)] pointer-events-none" />
        <div className="container mx-auto px-4 text-center relative">
          <p className="text-xs font-mono text-signal uppercase tracking-[0.2em] mb-4">
            Every revenue stream. One platform.
          </p>
          <h1 className="text-5xl md:text-7xl font-serif font-bold mb-6 bg-gradient-to-r from-ice via-sky to-signal bg-clip-text text-transparent leading-tight">
            Build the brand behind the apron.
          </h1>
          <p className="text-lg md:text-xl text-mid mb-10 max-w-2xl mx-auto leading-relaxed">
            For chefs — your videos, classes, bookings, and merch built around your craft.
            For food lovers — direct access to the chefs who'll change the way you cook.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/watch">
              <Button variant="primary" size="lg">Start Watching</Button>
            </Link>
            <Link href="/sign-up">
              <Button variant="secondary" size="lg">Become a Chef</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Live Now */}
      {liveStreams.length > 0 && (
        <section className="py-16 bg-deep">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl md:text-4xl font-serif font-bold">Live Now</h2>
              <Link href="/watch?tab=live">
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </div>
            <Carousel>
              {liveStreams.map((video) => (
                <div key={video.id} className="min-w-[280px] snap-start">
                  <VideoCard
                    video={video}
                    chefName={video.chef?.profile?.display_name || video.chef?.profile?.username}
                    chefSlug={video.chef?.slug}
                  />
                </div>
              ))}
            </Carousel>
          </div>
        </section>
      )}

      {/* Featured Chefs */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl md:text-4xl font-serif font-bold">Meet the Chefs</h2>
            <Link href="/watch?tab=chefs">
              <Button variant="ghost" size="sm">View All Chefs</Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredChefs.slice(0, 8).map((chef) => (
              <ChefCard key={chef.id} chef={chef} />
            ))}
          </div>
        </div>
      </section>

      {/* Transformation Challenge teaser */}
      <section className="py-16 bg-deep">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto bg-panel border border-raised rounded-2xl p-8 md:p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-signal/5 to-transparent rounded-2xl pointer-events-none" />
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-gold" />
              <span className="text-xs font-mono text-gold uppercase tracking-wider">Monthly Competition</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-ice mb-4">
              The Transformation Challenge
            </h2>
            <p className="text-mid text-lg mb-6 max-w-2xl leading-relaxed">
              Every month, chefs compete — not for views, but for real results. Their communities
              track verified weight loss together. The chef whose community transforms the most wins.
              Real food. Real chefs. Real change.
            </p>
            <div className="flex items-center gap-6 mb-8 flex-wrap">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-signal" />
                <span className="text-sm text-mid font-sans">Smart scale verified</span>
              </div>
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber" />
                <span className="text-sm text-mid font-sans">City-based leaderboard</span>
              </div>
            </div>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 text-signal hover:text-sky transition-colors text-sm font-sans"
            >
              Learn how it works <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-center mb-12">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-signal/20 text-signal mb-4">
                <Play className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-serif font-semibold mb-2">Watch & Learn</h3>
              <p className="text-mid">
                Stream live cooking sessions, unlock premium content, and master new techniques from expert chefs.
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber/20 text-amber mb-4">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-serif font-semibold mb-2">Support Chefs</h3>
              <p className="text-mid">
                Subscribe to your favorite chefs, send tips, and access exclusive content and experiences.
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green/20 text-green mb-4">
                <Calendar className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-serif font-semibold mb-2">Book Experiences</h3>
              <p className="text-mid">
                Reserve in-home private dinners, attend popup events, and order cook-along ingredient kits.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-signal/10 via-signal/5 to-transparent">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-5xl font-serif font-bold mb-4">
            Ready to start your culinary journey?
          </h2>
          <p className="text-xl text-mid mb-8 max-w-2xl mx-auto">
            Join the Twin Cities community learning from real chefs who cook real food.
          </p>
          <Link href="/sign-up">
            <Button variant="primary" size="lg">Sign Up Free</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
