import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { scoreApplication } from "@/lib/recruitment/score-application";
import { notifyNewApplication, notifyApplicantReceived } from "@/lib/recruitment/notify";
import { isRateLimited } from "@/lib/utils/rate-limit";

const BodySchema = z.object({
  full_name: z.string().min(2).max(100),
  email: z.string().email(),
  location: z.string().min(2).max(100),
  cuisine_types: z.array(z.string().min(1)).min(1).max(10),
  instagram_handle: z.string().max(100).nullable().optional(),
  tiktok_handle: z.string().max(100).nullable().optional(),
  youtube_handle: z.string().max(100).nullable().optional(),
  offers_streaming: z.boolean().optional().default(false),
  offers_in_home: z.boolean().optional().default(false),
  offers_popup: z.boolean().optional().default(false),
});

export async function POST(req: NextRequest) {
  // Rate limit: 5 applications per hour per IP
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (isRateLimited(`apply:${ip}`, 5, 3_600_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // At least one social handle required
  if (!body.instagram_handle && !body.tiktok_handle && !body.youtube_handle) {
    return NextResponse.json(
      { error: "At least one social handle is required" },
      { status: 400 }
    );
  }

  // At least one service required
  if (!body.offers_streaming && !body.offers_in_home && !body.offers_popup) {
    return NextResponse.json(
      { error: "At least one service must be selected" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  // Deduplicate by email — prevent double-submission
  const { data: existing } = await admin
    .from("chef_applications")
    .select("id, stage")
    .eq("email", body.email)
    .not("stage", "eq", "declined")
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      { error: "An application with this email is already in progress" },
      { status: 409 }
    );
  }

  const { data: inserted, error } = await admin
    .from("chef_applications")
    .insert({
      full_name: body.full_name,
      email: body.email,
      location: body.location,
      cuisine_types: body.cuisine_types,
      instagram_handle: body.instagram_handle ?? null,
      tiktok_handle: body.tiktok_handle ?? null,
      youtube_handle: body.youtube_handle ?? null,
      offers_streaming: body.offers_streaming,
      offers_in_home: body.offers_in_home,
      offers_popup: body.offers_popup,
      stage: "applied",
    })
    .select("id")
    .single();

  if (error || !inserted) {
    console.error("[apply] Insert error", error);
    return NextResponse.json({ error: "Failed to submit application" }, { status: 500 });
  }

  console.log(`[apply] Application inserted: ${inserted.id} (${body.full_name})`);

  // Fire-and-forget: scoring + admin notification
  scoreApplication(inserted.id).catch((err) =>
    console.error("[apply] Background scoring failed", err)
  );
  notifyNewApplication({
    applicationId: inserted.id,
    name: body.full_name,
    email: body.email,
    location: body.location,
    cuisines: body.cuisine_types,
  }).catch((err) => console.error("[apply] Notify failed", err));
  notifyApplicantReceived({
    name: body.full_name,
    email: body.email,
  }).catch((err) => console.error("[apply] Applicant notify failed", err));

  return NextResponse.json({ ok: true }, { status: 201 });
}
