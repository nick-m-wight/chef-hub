import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";
import { checkVideoAccess } from "@/lib/data/access";

interface Params {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/chef/[id]/access
 * Returns the viewer's access level for a chef's content.
 * [id] may be a chef UUID or slug — both are accepted.
 * Query params:
 *   video_id  — check access for a specific video
 */
export async function GET(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const videoId = searchParams.get("video_id");

  const supabase = await createClient();

  // Accept either a UUID or a slug
  const isUuid = /^[0-9a-f-]{36}$/i.test(id);
  const query = supabase.from("chefs").select("id").eq("is_approved", true);
  const { data: chef } = await (isUuid ? query.eq("id", id) : query.eq("slug", id)).maybeSingle();

  if (!chef) {
    return NextResponse.json({ error: "Chef not found" }, { status: 404 });
  }

  const user = await getCurrentUser();
  const viewerId = user?.id;

  // Check active channel subscription
  const { data: channelSub } = await supabase
    .from("channel_subscriptions")
    .select("id, status, current_period_end")
    .eq("viewer_id", viewerId ?? "")
    .eq("chef_id", chef.id)
    .eq("status", "active")
    .maybeSingle();

  // Check platform subscription
  const { data: platformSub } = await supabase
    .from("platform_subscriptions")
    .select("id, status, current_period_end")
    .eq("viewer_id", viewerId ?? "")
    .eq("status", "active")
    .maybeSingle();

  const result: Record<string, unknown> = {
    chef_id: chef.id,
    viewer_id: viewerId ?? null,
    has_channel_sub: !!channelSub,
    has_platform_sub: !!platformSub,
    channel_sub_expires: channelSub?.current_period_end ?? null,
    platform_sub_expires: platformSub?.current_period_end ?? null,
  };

  // If a specific video was requested, include its access result
  if (videoId) {
    const { data: video } = await supabase
      .from("videos")
      .select("id, tier, price_cents, chef_id")
      .eq("id", videoId)
      .eq("chef_id", chef.id)
      .maybeSingle();

    if (!video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    const access = await checkVideoAccess(
      video.id,
      video.tier,
      video.price_cents,
      video.chef_id,
      viewerId,
    );

    result.video_access = access;
  }

  return NextResponse.json(result);
}
