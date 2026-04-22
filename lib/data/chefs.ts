import { createClient } from "@/lib/supabase/server";
import { cache } from "react";
import type { Tables } from "@/types/database";

type Chef = Tables<"chefs">;
type Profile = Tables<"profiles">;

export type ChefWithProfile = Chef & { profile: Profile };

export const getChefBySlug = cache(async (slug: string): Promise<ChefWithProfile | null> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("chefs")
    .select(`
      id, slug, tagline, cuisines, location, base_rate, is_verified, is_approved,
      stripe_account_id, mux_stream_key, mux_stream_id, background_check_status,
      servsafe_verified, restream_add_on, rating, total_reviews, follower_count, created_at,
      stream_schedule, instagram_handle, tiktok_handle, youtube_handle,
      profile:profiles!chefs_id_fkey(id, username, display_name, avatar_url, bio, role, created_at)
    `)
    .eq("slug", slug)
    .eq("is_approved", true)
    .single();

  if (error) return null;
  return data as unknown as ChefWithProfile;
});

export const getChefVideos = cache(async (chefId: string, limit?: number) => {
  const supabase = await createClient();

  let query = supabase
    .from("videos")
    .select("id, chef_id, mux_asset_id, mux_playback_id, title, description, cuisine, thumbnail_url, duration_seconds, view_count, like_count, is_live, tier, price_cents, published_at, created_at")
    .eq("chef_id", chefId)
    .not("published_at", "is", null)
    .order("published_at", { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) return [];
  return data || [];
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

export const getChefRecipes = cache(async (chefId: string) => {
  const supabase = await createClient();

  const { data } = await supabase
    .from("recipes")
    .select("id, title, cuisine, prep_time_mins, cook_time_mins, servings, tags, access, price_cents, published_at, image_url, like_count")
    .eq("chef_id", chefId)
    .not("published_at", "is", null)
    .order("published_at", { ascending: false });

  return data ?? [];
});

export const getChefMerch = cache(async (chefId: string, limit = 4) => {
  const supabase = await createClient();

  const { data } = await supabase
    .from("merch")
    .select("id, title, price_cents, fulfillment, product_type, external_url, image_urls, tag_label, is_featured, like_count")
    .eq("chef_id", chefId)
    .not("published_at", "is", null)
    .order("is_featured", { ascending: false })
    .limit(limit);

  return data ?? [];
});
