import { NextRequest, NextResponse } from "next/server";
import { unstable_noStore as noStore, revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/server";
import { notifyChefApproved } from "@/lib/recruitment/notify";

export async function POST(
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

  // Check slug/username uniqueness — append random suffix if taken
  const { data: existingProfile } = await admin
    .from("profiles")
    .select("id")
    .eq("username", slug)
    .maybeSingle();

  const finalSlug = existingProfile
    ? `${slug}-${Math.random().toString(36).slice(2, 6)}`
    : slug;

  // Check if an auth user already exists (e.g. applied as an existing viewer)
  const { data: existingUsers } = await admin.auth.admin.listUsers();
  const existingAuthUser = existingUsers?.users.find((u) => u.email === app.email);

  let authUserId: string;

  if (existingAuthUser) {
    // Upgrade the existing user to chef role
    const { error: updateError } = await admin.auth.admin.updateUserById(existingAuthUser.id, {
      user_metadata: {
        ...existingAuthUser.user_metadata,
        role: "chef",
        display_name: app.full_name,
        username: finalSlug,
      },
    });
    if (updateError) {
      console.error("[approve] Auth user update failed", updateError);
      return NextResponse.json({ error: "Failed to upgrade existing account to chef" }, { status: 500 });
    }
    authUserId = existingAuthUser.id;

    // Trigger doesn't fire on UPDATE — upsert profile in case the row doesn't exist yet
    const { error: profileError } = await admin
      .from("profiles")
      .upsert({ id: authUserId, role: "chef", username: finalSlug, display_name: app.full_name }, { onConflict: "id" });
    if (profileError) {
      console.error("[approve] Profile role upgrade failed", profileError);
      return NextResponse.json({ error: "Failed to upgrade profile role" }, { status: 500 });
    }

    const { error: chefUpsertError } = await admin
      .from("chefs")
      .upsert({ id: authUserId, slug: finalSlug, is_approved: false }, { onConflict: "id" });
    if (chefUpsertError) {
      console.error("[approve] Chefs row upsert failed", chefUpsertError);
      return NextResponse.json({ error: "Failed to create chef profile row" }, { status: 500 });
    }
  } else {
    // Create the auth user without triggering Supabase's own invite email.
    // email_confirm: true marks the email as verified so they can sign in immediately.
    const { data: authData, error: authError } = await admin.auth.admin.createUser({
      email: app.email,
      email_confirm: true,
      user_metadata: {
        role: "chef",
        display_name: app.full_name,
        username: finalSlug,
      },
    });
    if (authError || !authData.user) {
      console.error("[approve] Auth user creation failed", authError);
      return NextResponse.json({ error: "Failed to create chef account" }, { status: 500 });
    }
    authUserId = authData.user.id;
  }

  // Generate a magic link so the chef can sign in from our welcome email
  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email: app.email,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/confirm`,
    },
  });
  if (linkError || !linkData?.properties?.action_link) {
    console.error("[approve] generateLink failed", linkError);
    return NextResponse.json({ error: "Chef account created but failed to generate sign-in link — check Supabase auth config" }, { status: 500 });
  }
  const signInLink = linkData.properties.action_link;

  // Update the chefs row with recruitment fields
  const { error: chefUpdateError } = await admin
    .from("chefs")
    .update({
      slug: finalSlug,
      location: app.location,
      cuisines: app.cuisine_types,
      background_check_status: "clear",
      is_approved: true,
      updated_at: new Date().toISOString(),
    })
    .eq("id", authUserId);
  if (chefUpdateError) {
    console.error("[approve] Chefs row update failed", chefUpdateError);
    return NextResponse.json({ error: "Chef account created but profile update failed" }, { status: 500 });
  }

  // Mark application approved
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
    signInLink,
  }).catch((err) => console.error("[approve] Notify failed", err));

  revalidatePath("/admin/recruitment");
  revalidatePath("/admin/chefs");

  return NextResponse.json({ ok: true, slug: finalSlug });
}
