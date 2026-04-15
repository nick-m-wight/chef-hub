import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/server";

const BodySchema = z.object({
  phone: z.string().min(10).max(20),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.profile.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const admin = createAdminClient();

  const { data: app, error: fetchError } = await admin
    .from("chef_applications")
    .select("id, stage, fit_score, bland_call_id")
    .eq("id", id)
    .single();

  if (fetchError || !app) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  if (app.stage !== "scored") {
    return NextResponse.json(
      { error: "Application must be scored before a call can be triggered" },
      { status: 409 }
    );
  }

  if ((app.fit_score ?? 0) < 60) {
    return NextResponse.json(
      { error: "Fit score is below 60 — call not permitted" },
      { status: 409 }
    );
  }

  if (app.bland_call_id) {
    return NextResponse.json(
      { error: "A call has already been initiated for this application" },
      { status: 409 }
    );
  }

  // Dev mode: skip Bland.ai, immediately complete the call as qualified
  const isDev =
    process.env.NODE_ENV !== "production" &&
    process.env.DEV_BYPASS_AUTH === "true";

  if (isDev) {
    const fakeCallId = `dev_call_${Date.now()}`;
    const transcript =
      "Interviewer: Hi, is this the chef applicant?\n" +
      "Applicant: Yes, speaking!\n" +
      "Interviewer: Great, tell me about your cooking background.\n" +
      "Applicant: I've been cooking professionally for 8 years. I absolutely love it and I'm definitely interested in joining ChefHub. Sounds great!\n" +
      "Interviewer: Wonderful. What cuisines do you specialise in?\n" +
      "Applicant: My listed cuisines, mostly. I'd love to share that with viewers.\n" +
      "Interviewer: Thanks — we'll be in touch!\n";

    const { error: updateError } = await admin
      .from("chef_applications")
      .update({
        bland_call_id: fakeCallId,
        bland_call_status: "completed",
        bland_call_transcript: transcript,
        bland_call_outcome: "qualified",
        stage: "called",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (updateError) throw new Error(`DB update failed: ${updateError.message}`);

    revalidatePath("/admin/recruitment");
    return NextResponse.json({
      ok: true,
      call_id: fakeCallId,
      call_status: "completed",
      call_outcome: "qualified",
      dev: true,
    });
  }

  const blandRes = await fetch("https://api.bland.ai/v1/calls", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: process.env.BLAND_AI_API_KEY!,
    },
    body: JSON.stringify({
      phone_number: body.phone,
      task: `You are calling on behalf of ChefHub, a culinary platform in the Twin Cities.
You are conducting a friendly qualification call with a chef who has applied to join.
Ask about their cooking background, what cuisines they specialize in, why they want to
join ChefHub, and whether they're comfortable cooking on camera or hosting events.
Keep it conversational and under 10 minutes. At the end, confirm their interest level.`,
      voice: "maya",
      record: true,
      wait_for_greeting: true,
      webhook: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/bland`,
      metadata: { application_id: id },
    }),
  });

  if (!blandRes.ok) {
    const err = await blandRes.text();
    console.error("[recruitment/call] Bland.ai error", err);
    return NextResponse.json({ error: "Failed to initiate call" }, { status: 502 });
  }

  const blandData = (await blandRes.json()) as { call_id: string };

  await admin
    .from("chef_applications")
    .update({
      bland_call_id: blandData.call_id,
      bland_call_status: "pending",
      stage: "called",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  revalidatePath("/admin/recruitment");
  return NextResponse.json({ ok: true, call_id: blandData.call_id });
}
