import { createClient } from "@/lib/supabase/server";
import { cache } from "react";

export const getLiveStreams = cache(async (limit = 20) => {
  const supabase = await createClient();

  const { data: videos, error } = await supabase
    .from("videos")
    .select(`
      *,
      chef:chefs(*, profile:profiles!chefs_id_fkey(*))
    `)
    .eq("is_live", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching live streams:", error);
    return [];
  }
  return videos || [];
});

export const getTrendingVideos = cache(async (limit = 20) => {
  const supabase = await createClient();

  const { data: videos, error } = await supabase
    .from("videos")
    .select(`
      *,
      chef:chefs(*, profile:profiles!chefs_id_fkey(*))
    `)
    .not("published_at", "is", null)
    .order("view_count", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching trending videos:", error);
    return [];
  }
  return videos || [];
});

export const getTrendingChefs = cache(async (limit = 20) => {
  const supabase = await createClient();

  const { data: chefs, error } = await supabase
    .from("chefs")
    .select("*, profile:profiles!chefs_id_fkey(*)")
    .eq("is_approved", true)
    .order("follower_count", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching trending chefs:", error);
    return [];
  }
  return chefs || [];
});

export const getVideosByCuisine = cache(async (cuisine: string, limit = 20) => {
  const supabase = await createClient();

  const { data: videos, error } = await supabase
    .from("videos")
    .select(`
      *,
      chef:chefs(*, profile:profiles!chefs_id_fkey(*))
    `)
    .eq("cuisine", cuisine)
    .not("published_at", "is", null)
    .order("view_count", { ascending: false })
    .limit(limit);

  if (error) return [];
  return videos || [];
});

export const getFeaturedChefs = cache(async (limit = 8) => {
  return getTrendingChefs(limit);
});
