import { createClient } from "@/lib/supabase/server";
import { cache } from "react";

export const getLiveStreams = cache(async (limit = 20) => {
  const supabase = await createClient();

  const { data: videos, error } = await supabase
    .from("videos")
    .select(`
      *,
      chef:chefs(*, profile:profiles(*))
    `)
    .eq("is_live", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return [];
  return videos || [];
});

export const getTrendingVideos = cache(async (limit = 20) => {
  const supabase = await createClient();

  const { data: videos, error } = await supabase
    .from("videos")
    .select(`
      *,
      chef:chefs(*, profile:profiles(*))
    `)
    .not("published_at", "is", null)
    .order("view_count", { ascending: false })
    .limit(limit);

  if (error) return [];
  return videos || [];
});

export const getTrendingChefs = cache(async (limit = 20) => {
  const supabase = await createClient();

  const { data: chefs, error } = await supabase
    .from("chefs")
    .select("*, profile:profiles(*)")
    .eq("is_approved", true)
    .order("follower_count", { ascending: false })
    .limit(limit);

  if (error) return [];
  return chefs || [];
});

export const getVideosByCuisine = cache(async (cuisine: string, limit = 20) => {
  const supabase = await createClient();

  const { data: videos, error } = await supabase
    .from("videos")
    .select(`
      *,
      chef:chefs(*, profile:profiles(*))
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
