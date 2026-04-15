import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.profile.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const admin = createAdminClient();

  const { data: app, error: fetchError } = await admin
    .from("chef_applications")
    .select("id, full_name, email, bland_call_outcome, checkr_candidate_id")
    .eq("id", id)
    .single();

  if (fetchError || !app) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  if (app.bland_call_outcome !== "qualified") {
    return NextResponse.json(
      { error: "Call outcome must be qualified before triggering background check" },
      { status: 409 }
    );
  }

  if (app.checkr_candidate_id) {
    return NextResponse.json(
      { error: "Background check already initiated" },
      { status: 409 }
    );
  }

  // Dev mode: skip Checkr, write fake IDs directly
  const isDev =
    process.env.NODE_ENV !== "production" &&
    process.env.DEV_BYPASS_AUTH === "true";

  if (isDev) {
    const fakeCandidateId = `dev_candidate_${Date.now()}`;
    const fakeReportId    = `dev_report_${Date.now()}`;
    await admin
      .from("chef_applications")
      .update({
        checkr_candidate_id: fakeCandidateId,
        checkr_report_id: fakeReportId,
        checkr_status: "pending",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    revalidatePath("/admin/recruitment");
    return NextResponse.json({ ok: true, candidate_id: fakeCandidateId, report_id: fakeReportId, dev: true });
  }

  const [firstName, ...rest] = app.full_name.trim().split(" ");
  const lastName = rest.join(" ") || firstName;

  const authHeader = `Basic ${Buffer.from(`${process.env.CHECKR_API_KEY}:`).toString("base64")}`;

  const candidateRes = await fetch("https://api.checkr.com/v1/candidates", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: authHeader },
    body: JSON.stringify({ first_name: firstName, last_name: lastName, email: app.email }),
  });

  if (!candidateRes.ok) {
    const err = await candidateRes.text();
    console.error("[checkr] Candidate creation failed", err);
    return NextResponse.json({ error: "Failed to create Checkr candidate" }, { status: 502 });
  }

  const candidate = (await candidateRes.json()) as { id: string };

  const reportRes = await fetch("https://api.checkr.com/v1/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: authHeader },
    body: JSON.stringify({ package: "tasker_standard", candidate_id: candidate.id }),
  });

  if (!reportRes.ok) {
    const err = await reportRes.text();
    console.error("[checkr] Report creation failed", err);
    return NextResponse.json({ error: "Failed to create Checkr report" }, { status: 502 });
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
    .eq("id", id);

  revalidatePath("/admin/recruitment");
  return NextResponse.json({ ok: true, candidate_id: candidate.id, report_id: report.id });
}
