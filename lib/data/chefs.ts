import { createClient } from "@/lib/supabase/server";
import { cache } from "react";

export const getChefBySlug = cache(async (slug: string) => {
  const supabase = await createClient();

  const { data: chef, error } = await supabase
    .from("chefs")
    .select(`
      *,
      profile:profiles!chefs_id_fkey(*)
    `)
    .eq("slug", slug)
    .eq("is_approved", true)
    .single();

  if (error) return null;
  return chef;
});

export const getChefVideos = cache(async (chefId: string, limit?: number) => {
  const supabase = await createClient();

  let query = supabase
    .from("videos")
    .select("*")
    .eq("chef_id", chefId)
    .not("published_at", "is", null)
    .order("published_at", { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data: videos, error } = await query;

  if (error) return [];
  return videos || [];
});

export const getChefStats = cache(async (chefId: string) => {
  const supabase = await createClient();

  const { data: chef } = await supabase
    .from("chefs")
    .select("follower_count, rating, total_reviews")
    .eq("id", chefId)
    .single();

  return chef || { follower_count: 0, rating: null, total_reviews: 0 };
});
