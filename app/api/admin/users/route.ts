import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/server";
import { notifyViewerInvite, notifyAdminChefInvite, notifyAccountDeleted } from "@/lib/recruitment/notify";
import type { SupabaseClient } from "@supabase/supabase-js";

const createSchema = z.object({
  email: z.string().email(),
  display_name: z.string().min(1).max(80),
  username: z
    .string()
    .min(2)
    .max(40)
    .regex(/^[a-z0-9_-]+$/, "Lowercase letters, numbers, _ and - only"),
  role: z.enum(["viewer", "chef"]).default("viewer"),
});

const deleteSchema = z.object({
  user_id: z.string().uuid(),
});

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.profile.role !== "admin") return null;
  return user;
}

// ── Cascade delete helpers ────────────────────────────────────────────────────
// The schema has many FK chains without ON DELETE CASCADE. We delete in
// dependency order so no constraint is violated.

async function cascadeDeleteChef(db: SupabaseClient, userId: string) {
  // Collect IDs of owned rows that have children
  const [{ data: videos }, { data: bookings }, { data: popups }] = await Promise.all([
    db.from("videos").select("id").eq("chef_id", userId),
    db.from("bookings").select("id").eq("chef_id", userId),
    db.from("popups").select("id").eq("chef_id", userId),
  ]);

  const videoIds = (videos ?? []).map((r) => r.id);
  const bookingIds = (bookings ?? []).map((r) => r.id);
  const popupIds = (popups ?? []).map((r) => r.id);

  // Children of videos
  if (videoIds.length > 0) {
    await db.from("content_unlocks").delete().in("video_id", videoIds);
  }

  // Children of bookings
  if (bookingIds.length > 0) {
    await Promise.all([
      db.from("booking_reads").delete().in("booking_id", bookingIds),
      db.from("booking_messages").delete().in("booking_id", bookingIds),
      db.from("reviews").delete().in("booking_id", bookingIds),
    ]);
  }

  // Children of popups
  if (popupIds.length > 0) {
    await db.from("popup_tickets").delete().in("popup_id", popupIds);
  }

  // order_items reference both chef and merch — delete before merch
  await db.from("order_items").delete().eq("chef_id", userId);

  // partner_listings.imported_by is NOT NULL — delete clicks first, then listings
  const { data: listings } = await db
    .from("partner_listings")
    .select("id")
    .eq("imported_by", userId);
  const listingIds = (listings ?? []).map((r) => r.id);
  if (listingIds.length > 0) {
    await db.from("partner_clicks").delete().in("listing_id", listingIds);
  }
  await db.from("partner_listings").delete().eq("imported_by", userId);
  // Null out reviewed_by references (nullable FK, can't delete — chef may have reviewed others' listings)
  await db.from("partner_listings").update({ reviewed_by: null }).eq("reviewed_by", userId);

  // Chef-owned tables (no surviving children at this point)
  await Promise.all([
    db.from("videos").delete().eq("chef_id", userId),
    db.from("tips").delete().eq("chef_id", userId),
    db.from("kit_orders").delete().eq("chef_id", userId),
    db.from("channel_subscriptions").delete().eq("chef_id", userId),
    db.from("bookings").delete().eq("chef_id", userId),
    db.from("popups").delete().eq("chef_id", userId),
    db.from("follows").delete().eq("chef_id", userId),
    db.from("merch").delete().eq("chef_id", userId),
    db.from("chef_engagement_events").delete().eq("chef_id", userId),
    db.from("chef_visibility_scores").delete().eq("chef_id", userId),
    // daily_quests.chef_id is nullable — null it out rather than delete
    db.from("daily_quests").update({ chef_id: null }).eq("chef_id", userId),
  ]);
}

async function cascadeDeleteViewer(db: SupabaseClient, userId: string) {
  // Collect booking IDs for this viewer
  const { data: bookings } = await db
    .from("bookings")
    .select("id")
    .eq("viewer_id", userId);
  const bookingIds = (bookings ?? []).map((r) => r.id);

  if (bookingIds.length > 0) {
    await Promise.all([
      db.from("booking_reads").delete().in("booking_id", bookingIds),
      db.from("booking_messages").delete().in("booking_id", bookingIds),
      db.from("reviews").delete().in("booking_id", bookingIds),
    ]);
  }

  // Also clean up messages sent by this user in other chefs' bookings
  await db.from("booking_messages").delete().eq("sender_id", userId);
  await db.from("booking_reads").delete().eq("user_id", userId);

  // Collect order IDs for this viewer
  const { data: orders } = await db
    .from("orders")
    .select("id")
    .eq("viewer_id", userId);
  const orderIds = (orders ?? []).map((r) => r.id);
  if (orderIds.length > 0) {
    await db.from("order_items").delete().in("order_id", orderIds);
  }

  await Promise.all([
    db.from("platform_subscriptions").delete().eq("viewer_id", userId),
    db.from("channel_subscriptions").delete().eq("viewer_id", userId),
    db.from("content_unlocks").delete().eq("viewer_id", userId),
    db.from("tips").delete().eq("viewer_id", userId),
    db.from("popup_tickets").delete().eq("viewer_id", userId),
    db.from("kit_orders").delete().eq("viewer_id", userId),
    db.from("follows").delete().eq("viewer_id", userId),
    db.from("bookings").delete().eq("viewer_id", userId),
    db.from("orders").delete().eq("viewer_id", userId),
    db.from("weigh_ins").delete().eq("viewer_id", userId),
    db.from("transform_challenges").delete().eq("viewer_id", userId),
    db.from("transform_profiles").delete().eq("viewer_id", userId),
    db.from("user_health_profiles").delete().eq("viewer_id", userId),
    db.from("food_logs").delete().eq("viewer_id", userId),
    db.from("character_item_inventory").delete().eq("viewer_id", userId),
    db.from("character_profiles").delete().eq("viewer_id", userId),
    db.from("daily_quests").delete().eq("viewer_id", userId),
    db.from("reviews").delete().eq("reviewee_id", userId),
  ]);
}

// ── Route handlers ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  if (!await requireAdmin()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { email, display_name, username, role } = parsed.data;
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ error: "Username already taken" }, { status: 409 });
  }

  const { data, error } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: { role, display_name, username },
  });

  if (error || !data.user) {
    if (error?.message?.includes("already been registered")) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }

  // Recovery link: 24h expiry (vs 1h for magiclink), uses implicit flow → /auth/confirm
  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: "recovery",
    email,
    options: { redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/confirm` },
  });

  const signInLink = linkData?.properties?.action_link;
  let emailSent = false;
  let emailError: string | null = null;

  if (!signInLink || linkError) {
    emailError = linkError?.message ?? "Failed to generate sign-in link";
  } else {
    try {
      if (role === "viewer") {
        await notifyViewerInvite({ display_name: display_name || username, email, signInLink });
      } else {
        await notifyAdminChefInvite({ display_name: display_name || username, email, signInLink });
      }
      emailSent = true;
    } catch (err) {
      emailError = err instanceof Error ? err.message : "Email failed to send";
      console.error("[POST /api/admin/users] invite email failed:", err);
    }
  }

  revalidatePath("/admin/viewers");
  revalidatePath("/admin/chefs");
  return NextResponse.json({ ok: true, id: data.user.id, emailSent, emailError }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  if (!await requireAdmin()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { user_id } = parsed.data;
  const admin = createAdminClient();

  const [{ data: profile }, { data: authUser }] = await Promise.all([
    admin.from("profiles").select("role, display_name, username").eq("id", user_id).maybeSingle(),
    admin.auth.admin.getUserById(user_id),
  ]);

  const email = authUser?.user?.email;
  const displayName = profile?.display_name || profile?.username || "there";
  const role = (profile?.role ?? "viewer") as "viewer" | "chef";

  try {
    if (profile?.role === "chef") {
      await cascadeDeleteChef(admin, user_id);
    }
    await cascadeDeleteViewer(admin, user_id);
  } catch (err) {
    console.error("[DELETE /api/admin/users] cascade error:", err);
    return NextResponse.json({ error: "Failed to clean up user data" }, { status: 500 });
  }

  // Try auth delete first (cascades profile row); fall back to direct profile delete
  // for seed/imported users that have no auth.users record.
  const { error: authError } = await admin.auth.admin.deleteUser(user_id);
  if (authError) {
    const { error: profileError } = await admin
      .from("profiles")
      .delete()
      .eq("id", user_id);
    if (profileError) {
      console.error("[DELETE /api/admin/users] profile delete error:", profileError);
      return NextResponse.json({ error: profileError.message }, { status: 500 });
    }
  }

  if (email) {
    notifyAccountDeleted({ display_name: displayName, email, role })
      .catch((err) => console.error("[DELETE /api/admin/users] deletion email failed:", err));
  }

  revalidatePath("/admin/viewers");
  revalidatePath("/admin/chefs");
  revalidatePath("/admin/dashboard");
  return NextResponse.json({ ok: true });
}
