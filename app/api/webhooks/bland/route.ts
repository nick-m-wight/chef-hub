import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { createAdminClient } from "@/lib/supabase/server";
import { notifyCallComplete } from "@/lib/recruitment/notify";

interface BlandWebhookPayload {
  call_id: string;
  status: string;
  transcript?: string;
  metadata?: { application_id?: string };
}

export async function POST(req: NextRequest) {
  // Verify webhook secret using timing-safe comparison
  const secret = req.headers.get("bland-webhook-secret");
  const expected = process.env.BLAND_AI_WEBHOOK_SECRET;
  if (!secret || !expected) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }
  try {
    const match = timingSafeEqual(Buffer.from(secret), Buffer.from(expected));
    if (!match) return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let payload: BlandWebhookPayload;
  try {
    payload = (await req.json()) as BlandWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const applicationId = payload.metadata?.application_id;
  if (!applicationId) {
    // Not our call — ignore
    return NextResponse.json({ ok: true });
  }

  const admin = createAdminClient();

  // Map Bland status to our enum
  const callStatus = ((): "pending" | "completed" | "no_answer" | "failed" => {
    switch (payload.status) {
      case "completed":
        return "completed";
      case "no-answer":
      case "no_answer":
        return "no_answer";
      case "failed":
      case "error":
        return "failed";
      default:
        return "pending";
    }
  })();

  if (callStatus !== "completed") {
    await admin
      .from("chef_applications")
      .update({
        bland_call_status: callStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", applicationId);

    return NextResponse.json({ ok: true });
  }

  // Determine outcome from transcript using simple heuristic
  // Admin can override in the detail page
  const transcript = payload.transcript ?? "";
  const lowerTranscript = transcript.toLowerCase();

  const negativeSignals = [
    "not interested", "no thank you", "not right now", "maybe later",
    "changed my mind", "i don't think", "pass on this",
  ];
  const positiveSignals = [
    "sounds great", "i'd love to", "definitely interested", "yes",
    "absolutely", "excited", "let's do it", "sign me up",
  ];

  const negativeHits = negativeSignals.filter((s) => lowerTranscript.includes(s)).length;
  const positiveHits = positiveSignals.filter((s) => lowerTranscript.includes(s)).length;

  const outcome: "qualified" | "unqualified" | "needs_review" =
    transcript.length < 100
      ? "needs_review"
      : negativeHits > positiveHits
      ? "unqualified"
      : positiveHits > 0
      ? "qualified"
      : "needs_review";

  await admin
    .from("chef_applications")
    .update({
      bland_call_status: "completed",
      bland_call_transcript: transcript,
      bland_call_outcome: outcome,
      updated_at: new Date().toISOString(),
    })
    .eq("id", applicationId);

  const { data: appData } = await admin
    .from("chef_applications")
    .select("id, full_name, email")
    .eq("id", applicationId)
    .single();

  if (appData) {
    notifyCallComplete({
      applicationId,
      name: appData.full_name,
      outcome,
    }).catch((err) => console.error("[bland-webhook] Notify failed", err));

    // Auto-trigger Checkr if qualified
    if (outcome === "qualified") {
      triggerCheckr(applicationId, appData.full_name, appData.email).catch((err) =>
        console.error("[bland-webhook] Auto Checkr trigger failed", err)
      );
    }
  }

  return NextResponse.json({ ok: true });
}

async function triggerCheckr(
  applicationId: string,
  fullName: string,
  email: string
) {
  const admin = createAdminClient();

  const [firstName, ...rest] = fullName.trim().split(" ");
  const lastName = rest.join(" ") || firstName;

  const candidateRes = await fetch("https://api.checkr.com/v1/candidates", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${process.env.CHECKR_API_KEY}:`).toString("base64")}`,
    },
    body: JSON.stringify({ first_name: firstName, last_name: lastName, email }),
  });

  if (!candidateRes.ok) {
    throw new Error(`Checkr candidate creation failed: ${await candidateRes.text()}`);
  }

  const candidate = (await candidateRes.json()) as { id: string };

  const reportRes = await fetch("https://api.checkr.com/v1/reports", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${process.env.CHECKR_API_KEY}:`).toString("base64")}`,
    },
    body: JSON.stringify({
      package: "tasker_standard",
      candidate_id: candidate.id,
    }),
  });

  if (!reportRes.ok) {
    throw new Error(`Checkr report creation failed: ${await reportRes.text()}`);
  }

  const report = (await reportRes.json()) as { id: string };

  await admin
    .from("chef_applications")
    .update({
      checkr_candidate_id: candidate.id,
      checkr_report_id: report.id,
      checkr_status: "pending",
      updated_at: new Date().toISOString(),
    })
    .eq("id", applicationId);
}
