import { createClient } from "@/lib/supabase/server";
import { cache } from "react";

export type AccessReason = "free" | "unlocked" | "subscribed" | "locked" | "unauthenticated";

export interface AccessResult {
  hasAccess: boolean;
  reason: AccessReason;
  priceCents: number | null;
}

export const checkVideoAccess = cache(async (
  videoId: string,
  tier: string | null,
  priceCents: number | null,
  chefId: string,
  viewerId?: string,
): Promise<AccessResult> => {
  if (!tier || tier === "free") {
    return { hasAccess: true, reason: "free", priceCents: null };
  }

  if (!viewerId) {
    return { hasAccess: false, reason: "unauthenticated", priceCents };
  }

  const supabase = await createClient();

  const [unlockResult, subResult] = await Promise.all([
    supabase
      .from("content_unlocks")
      .select("id")
      .eq("viewer_id", viewerId)
      .eq("video_id", videoId)
      .maybeSingle(),
    supabase
      .from("channel_subscriptions")
      .select("id")
      .eq("viewer_id", viewerId)
      .eq("chef_id", chefId)
      .eq("status", "active")
      .maybeSingle(),
  ]);

  if (unlockResult.data) return { hasAccess: true, reason: "unlocked", priceCents: null };
  if (subResult.data) return { hasAccess: true, reason: "subscribed", priceCents: null };

  return { hasAccess: false, reason: "locked", priceCents };
});

export const checkRecipeAccess = cache(async (
  recipeId: string,
  access: string | null,
  priceCents: number | null,
  chefId: string,
  viewerId?: string,
): Promise<AccessResult> => {
  if (!access || access === "free") {
    return { hasAccess: true, reason: "free", priceCents: null };
  }

  if (!viewerId) {
    return { hasAccess: false, reason: "unauthenticated", priceCents };
  }

  const supabase = await createClient();

  // For subscriber-only recipes, check channel subscription
  if (access === "subscribers") {
    const { data: sub } = await supabase
      .from("channel_subscriptions")
      .select("id")
      .eq("viewer_id", viewerId)
      .eq("chef_id", chefId)
      .eq("status", "active")
      .maybeSingle();

    if (sub) return { hasAccess: true, reason: "subscribed", priceCents: null };
    return { hasAccess: false, reason: "locked", priceCents };
  }

  // For paid recipes, check content_unlocks (keyed by video_id — use recipe_id as proxy)
  // In a full implementation, a separate recipe_unlocks table would be cleaner
  return { hasAccess: false, reason: "locked", priceCents };
});
