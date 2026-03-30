import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/server";
import { notifyCheckrClear } from "@/lib/recruitment/notify";

interface CheckrWebhookPayload {
  type: string;
  data: {
    object: {
      id: string;
      status: string;
      candidate_id: string;
    };
  };
}

export async function POST(req: NextRequest) {
  const body = await req.text();

  // Verify Checkr webhook signature (HMAC-SHA256)
  const sig = req.headers.get("x-checkr-signature");
  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const expected = crypto
    .createHmac("sha256", process.env.CHECKR_WEBHOOK_SECRET ?? "")
    .update(body)
    .digest("hex");

  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let payload: CheckrWebhookPayload;
  try {
    payload = JSON.parse(body) as CheckrWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (payload.type !== "report.completed" && payload.type !== "report.updated") {
    return NextResponse.json({ ok: true }); // not relevant
  }

  const report = payload.data.object;

  const statusMap: Record<string, "pending" | "clear" | "consider" | "suspended" | "dispute"> = {
    clear: "clear",
    consider: "consider",
    suspended: "suspended",
    dispute: "dispute",
    pending: "pending",
    processing: "pending",
  };
  const checkrStatus = statusMap[report.status] ?? "pending";

  const admin = createAdminClient();

  const { data: app } = await admin
    .from("chef_applications")
    .select("id, full_name")
    .eq("checkr_report_id", report.id)
    .maybeSingle();

  if (!app) {
    return NextResponse.json({ ok: true }); // not our report
  }

  const updates: Record<string, unknown> = {
    checkr_status: checkrStatus,
    updated_at: new Date().toISOString(),
  };

  if (checkrStatus !== "pending") {
    updates.stage = "checked";
  }

  await admin.from("chef_applications").update(updates).eq("id", app.id);

  if (checkrStatus === "clear") {
    notifyCheckrClear({
      applicationId: app.id,
      name: app.full_name,
    }).catch((err) => console.error("[checkr-webhook] Notify failed", err));
  }

  return NextResponse.json({ ok: true });
}
