export const dynamic = "force-dynamic";

import Link from "next/link";
import { ChefHat, Play, Clock, BookOpen, ShoppingBag } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/server";

interface Props {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";

  if (!query) {
    return (
      <main className="container mx-auto px-4 py-16 max-w-4xl">
        <p className="text-mid text-sm font-sans">Enter a search term to find chefs, videos, recipes, and products.</p>
      </main>
    );
  }

  const supabase = createAdminClient();
  const pattern = `%${query}%`;

  const [
    { data: chefRows },
    { data: videoRows },
    { data: recipeRows },
    { data: merchRows },
    { data: chefByName },
  ] = await Promise.all([
    supabase
      .from("chefs")
      .select("id, slug, tagline, profile:profiles!chefs_id_fkey(display_name, avatar_url)")
      .eq("is_approved", true)
      .ilike("slug", pattern)
      .limit(8),
    supabase
      .from("videos")
      .select(`
        id, title, thumbnail_url, duration_seconds, view_count,
        chef:chefs!videos_chef_id_fkey(slug, profile:profiles!chefs_id_fkey(display_name))
      `)
      .not("published_at", "is", null)
      .eq("is_live", false)
      .ilike("title", pattern)
      .order("view_count", { ascending: false })
      .limit(12),
    supabase
      .from("recipes")
      .select(`
        id, title, cuisine, image_url, access, price_cents,
        chef:chefs!recipes_chef_id_fkey(slug, profile:profiles!chefs_id_fkey(display_name))
      `)
      .not("published_at", "is", null)
      .ilike("title", pattern)
      .limit(8),
    supabase
      .from("merch")
      .select(`
        id, title, price_cents, image_urls, product_type,
        chef:chefs!merch_chef_id_fkey(slug, profile:profiles!chefs_id_fkey(display_name))
      `)
      .not("published_at", "is", null)
      .ilike("title", pattern)
      .order("is_featured", { ascending: false })
      .limit(8),
    supabase
      .from("profiles")
      .select("display_name, avatar_url, chef:chefs!chefs_id_fkey(slug, tagline, is_approved)")
      .ilike("display_name", pattern)
      .eq("role", "chef")
      .limit(8),
  ]);

  // Merge and deduplicate chefs
  const chefSlugsSeen = new Set<string>();
  const chefs: { slug: string; display_name: string | null; avatar_url: string | null; tagline: string | null }[] = [];

  for (const row of chefRows ?? []) {
    const profile = row.profile as { display_name?: string | null; avatar_url?: string | null } | null;
    if (!chefSlugsSeen.has(row.slug)) {
      chefSlugsSeen.add(row.slug);
      chefs.push({ slug: row.slug, display_name: profile?.display_name ?? null, avatar_url: profile?.avatar_url ?? null, tagline: row.tagline });
    }
  }
  for (const row of chefByName ?? []) {
    const chef = row.chef as { slug?: string; tagline?: string | null; is_approved?: boolean } | null;
    if (chef?.slug && chef.is_approved && !chefSlugsSeen.has(chef.slug)) {
      chefSlugsSeen.add(chef.slug);
      chefs.push({ slug: chef.slug, display_name: row.display_name, avatar_url: row.avatar_url, tagline: chef.tagline ?? null });
    }
  }

  type Video = { id: string; title: string; thumbnail_url: string | null; duration_seconds: number | null; view_count: number; chef: { slug: string; profile: { display_name: string | null } | null } | null };
  type Recipe = { id: string; title: string; cuisine: string | null; image_url: string | null; access: string; price_cents: number | null; chef: { slug: string; profile: { display_name: string | null } | null } | null };
  type Merch = { id: string; title: string; price_cents: number; image_urls: string[] | null; product_type: string | null; chef: { slug: string; profile: { display_name: string | null } | null } | null };

  const videos = (videoRows ?? []) as unknown as Video[];
  const recipes = (recipeRows ?? []) as unknown as Recipe[];
  const merch = (merchRows ?? []) as unknown as Merch[];

  const hasResults = chefs.length > 0 || videos.length > 0 || recipes.length > 0 || merch.length > 0;

  return (
    <main className="container mx-auto px-4 py-10 max-w-4xl space-y-12">
      <div>
        <h1 className="text-2xl font-serif font-bold text-ice">
          Results for <span className="text-signal">&ldquo;{query}&rdquo;</span>
        </h1>
        {!hasResults && (
          <p className="text-mid text-sm mt-3 font-sans">Nothing found. Try a different search.</p>
        )}
      </div>

      {chefs.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xs font-mono text-muted uppercase tracking-wider flex items-center gap-2">
            <ChefHat className="w-3.5 h-3.5" /> Chefs
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {chefs.map((chef) => (
              <Link
                key={chef.slug}
                href={`/chef/${chef.slug}`}
                className="bg-panel border border-raised rounded-xl p-4 flex flex-col items-center text-center gap-2 hover:border-signal/50 hover:bg-raised/40 transition-colors"
              >
                {chef.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={chef.avatar_url} alt={chef.display_name ?? chef.slug} className="w-14 h-14 rounded-full object-cover" />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-raised flex items-center justify-center">
                    <ChefHat className="w-6 h-6 text-muted" />
                  </div>
                )}
                <p className="text-sm font-medium text-ice leading-tight line-clamp-1">{chef.display_name ?? chef.slug}</p>
                {chef.tagline && <p className="text-[11px] text-muted font-mono line-clamp-1">{chef.tagline}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {videos.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xs font-mono text-muted uppercase tracking-wider flex items-center gap-2">
            <Play className="w-3.5 h-3.5" /> Videos
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {videos.map((video) => {
              const chefProfile = video.chef?.profile;
              const mins = video.duration_seconds ? Math.floor(video.duration_seconds / 60) : null;
              return (
                <Link
                  key={video.id}
                  href={`/watch/${video.id}`}
                  className="group bg-panel border border-raised rounded-xl overflow-hidden hover:border-signal/50 transition-colors"
                >
                  <div className="aspect-video bg-raised relative overflow-hidden">
                    {video.thumbnail_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={video.thumbnail_url} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Play className="w-8 h-8 text-muted" />
                      </div>
                    )}
                    {mins !== null && (
                      <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-bg/80 text-[10px] font-mono text-ice flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />{mins}m
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium text-ice line-clamp-2 leading-snug">{video.title}</p>
                    {chefProfile?.display_name && (
                      <p className="text-[11px] font-mono text-mid mt-1">{chefProfile.display_name}</p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {recipes.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xs font-mono text-muted uppercase tracking-wider flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5" /> Recipes
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {recipes.map((recipe) => {
              const chefProfile = recipe.chef?.profile;
              return (
                <Link
                  key={recipe.id}
                  href={`/recipes/${recipe.id}`}
                  className="group bg-panel border border-raised rounded-xl overflow-hidden hover:border-signal/50 transition-colors"
                >
                  <div className="aspect-square bg-raised overflow-hidden">
                    {recipe.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={recipe.image_url} alt={recipe.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="w-8 h-8 text-muted" />
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium text-ice line-clamp-2 leading-snug">{recipe.title}</p>
                    {chefProfile?.display_name && (
                      <p className="text-[11px] font-mono text-mid mt-1">{chefProfile.display_name}</p>
                    )}
                    {recipe.cuisine && (
                      <p className="text-[10px] font-mono text-muted mt-0.5">{recipe.cuisine}</p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {merch.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xs font-mono text-muted uppercase tracking-wider flex items-center gap-2">
            <ShoppingBag className="w-3.5 h-3.5" /> Products
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {merch.map((item) => {
              const chefProfile = item.chef?.profile;
              const imageUrl = item.image_urls?.[0] ?? null;
              return (
                <Link
                  key={item.id}
                  href={`/shop/${item.id}`}
                  className="group bg-panel border border-raised rounded-xl overflow-hidden hover:border-signal/50 transition-colors"
                >
                  <div className="aspect-square bg-raised overflow-hidden">
                    {imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingBag className="w-8 h-8 text-muted" />
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium text-ice line-clamp-2 leading-snug">{item.title}</p>
                    {chefProfile?.display_name && (
                      <p className="text-[11px] font-mono text-mid mt-1">{chefProfile.display_name}</p>
                    )}
                    <p className="text-sm font-serif font-bold text-ice mt-1">${(item.price_cents / 100).toFixed(2)}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
