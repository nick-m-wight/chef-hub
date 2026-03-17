import { createClient } from "@/lib/supabase/server";
import { cache } from "react";
import type { Tables } from "@/types/database";

type Video = Tables<"videos">;
type Chef = Tables<"chefs">;
type Profile = Tables<"profiles">;

export type VideoWithChef = Video & {
  chef: (Chef & { profile: Profile | null }) | null;
};

export type ChefWithProfile = Chef & { profile: Profile };

export const getLiveStreams = cache(async (limit = 20): Promise<VideoWithChef[]> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("videos")
    .select(`
      id, chef_id, mux_asset_id, mux_playback_id, title, description, cuisine,
      thumbnail_url, duration_seconds, view_count, is_live, tier, price_cents,
      published_at, created_at,
      chef:chefs(id, slug, tagline, stripe_account_id, follower_count, rating,
        profile:profiles!chefs_id_fkey(id, username, display_name, avatar_url))
    `)
    .eq("is_live", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching live streams:", error);
    return [];
  }
  return (data || []) as unknown as VideoWithChef[];
});

export const getTrendingVideos = cache(async (limit = 20): Promise<VideoWithChef[]> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("videos")
    .select(`
      id, chef_id, mux_asset_id, mux_playback_id, title, description, cuisine,
      thumbnail_url, duration_seconds, view_count, is_live, tier, price_cents,
      published_at, created_at,
      chef:chefs(id, slug, tagline, stripe_account_id, follower_count, rating,
        profile:profiles!chefs_id_fkey(id, username, display_name, avatar_url))
    `)
    .not("published_at", "is", null)
    .order("view_count", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching trending videos:", error);
    return [];
  }
  return (data || []) as unknown as VideoWithChef[];
});

export const getTrendingChefs = cache(async (limit = 20): Promise<ChefWithProfile[]> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("chefs")
    .select(`
      id, slug, tagline, cuisines, location, base_rate, is_verified, is_approved,
      stripe_account_id, mux_stream_key, mux_stream_id, background_check_status,
      servsafe_verified, restream_add_on, rating, total_reviews, follower_count, created_at,
      profile:profiles!chefs_id_fkey(id, username, display_name, avatar_url, bio, role, created_at)
    `)
    .eq("is_approved", true)
    .order("follower_count", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching trending chefs:", error);
    return [];
  }
  return (data || []) as unknown as ChefWithProfile[];
});

export const getVideosByCuisine = cache(async (
  cuisine: string,
  limit = 20,
): Promise<VideoWithChef[]> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("videos")
    .select(`
      id, chef_id, mux_asset_id, mux_playback_id, title, description, cuisine,
      thumbnail_url, duration_seconds, view_count, is_live, tier, price_cents,
      published_at, created_at,
      chef:chefs(id, slug, tagline, stripe_account_id, follower_count, rating,
        profile:profiles!chefs_id_fkey(id, username, display_name, avatar_url))
    `)
    .eq("cuisine", cuisine)
    .not("published_at", "is", null)
    .order("view_count", { ascending: false })
    .limit(limit);

  if (error) return [];
  return (data || []) as unknown as VideoWithChef[];
});

export const getFeaturedChefs = cache(async (limit = 8): Promise<ChefWithProfile[]> => {
  return getTrendingChefs(limit);
});
