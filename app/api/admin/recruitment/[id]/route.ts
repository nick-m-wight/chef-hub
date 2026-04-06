import { NextRequest, NextResponse } from "next/server";
import { unstable_noStore as noStore } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  noStore();
  const user = await getCurrentUser();
  if (!user || user.profile.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("chef_applications")
    .select("id, full_name, email, location, cuisine_types, offers_streaming, offers_in_home, offers_popup, instagram_handle, tiktok_handle, youtube_handle, social_stats, fit_score, fit_score_breakdown, bland_call_id, bland_call_status, bland_call_transcript, bland_call_outcome, checkr_candidate_id, checkr_report_id, checkr_status, stage, decline_reason, reviewed_by, reviewed_at, created_at, updated_at")
    .eq("id", id)
    .single();

  // Never expose OAuth access tokens to client
  if (error || !data) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}

const PatchSchema = z.object({
  instagram_handle: z.string().nullable().optional(),
  tiktok_handle: z.string().nullable().optional(),
  youtube_handle: z.string().nullable().optional(),
  fit_score: z.number().int().min(0).max(100).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.profile.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  const { instagram_handle, tiktok_handle, youtube_handle, fit_score } = parsed.data;
  if (instagram_handle !== undefined) updates.instagram_handle = instagram_handle;
  if (tiktok_handle !== undefined) updates.tiktok_handle = tiktok_handle;
  if (youtube_handle !== undefined) updates.youtube_handle = youtube_handle;
  if (fit_score !== undefined) updates.fit_score = fit_score;

  const admin = createAdminClient();
  const { error } = await admin
    .from("chef_applications")
    .update(updates)
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
