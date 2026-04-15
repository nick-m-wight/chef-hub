import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/server";
import { notifyChefDeclined } from "@/lib/recruitment/notify";

const BodySchema = z.object({
  reason: z.string().min(1).max(500),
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

  const { data: app } = await admin
    .from("chef_applications")
    .select("full_name, email")
    .eq("id", id)
    .single();

  const { error } = await admin
    .from("chef_applications")
    .update({
      stage: "declined",
      decline_reason: body.reason,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: "Failed to decline application" }, { status: 500 });
  }

  revalidatePath("/admin/recruitment");

  if (app) {
    notifyChefDeclined({
      name: app.full_name,
      email: app.email,
      reason: body.reason,
    }).catch((err) => console.error("[decline] Notify failed", err));
  }

  return NextResponse.json({ ok: true });
}
