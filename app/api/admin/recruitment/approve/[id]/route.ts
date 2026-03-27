import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/server";
import { notifyChefApproved } from "@/lib/recruitment/notify";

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
    .select("id, full_name, email, location, cuisine_types, stage, checkr_status")
    .eq("id", id)
    .single();

  if (fetchError || !app) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  if (app.stage !== "checked") {
    return NextResponse.json(
      { error: "Application must be at stage checked before approval" },
      { status: 409 }
    );
  }

  if (app.checkr_status !== "clear") {
    return NextResponse.json(
      { error: "Background check must be clear before approval" },
      { status: 409 }
    );
  }

  // Build slug from full name
  const slug = app.full_name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  // Check slug uniqueness — append random suffix if taken
  const { data: existingChef } = await admin
    .from("chefs")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  const finalSlug = existingChef
    ? `${slug}-${Math.random().toString(36).slice(2, 6)}`
    : slug;

  // Insert into chefs with is_approved=false — founder activates in /admin/chefs
  const { error: insertError } = await admin.from("chefs").insert({
    id: crypto.randomUUID(),
    slug: finalSlug,
    location: app.location,
    cuisines: app.cuisine_types,
    is_approved: false, // founder reviews in /admin/chefs before activation
    background_check_status: "clear",
  });

  if (insertError) {
    console.error("[approve] Chef insert error", insertError);
    return NextResponse.json({ error: "Failed to create chef record" }, { status: 500 });
  }

  await admin
    .from("chef_applications")
    .update({
      stage: "approved",
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  notifyChefApproved({
    name: app.full_name,
    email: app.email,
    slug: finalSlug,
  }).catch((err) => console.error("[approve] Notify failed", err));

  return NextResponse.json({ ok: true, slug: finalSlug });
}
