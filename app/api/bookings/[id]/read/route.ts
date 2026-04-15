import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";

interface Params { params: Promise<{ id: string }> }

export async function POST(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createAdminClient();

  const { data: booking } = await admin
    .from("bookings")
    .select("viewer_id, chef_id")
    .eq("id", id)
    .maybeSingle();

  if (!booking || (booking.viewer_id !== user.id && booking.chef_id !== user.id)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await admin
    .from("booking_reads")
    .upsert(
      { booking_id: id, user_id: user.id, last_read_at: new Date().toISOString() },
      { onConflict: "booking_id,user_id" }
    );

  if (error) {
    console.error("[read POST] upsert failed:", error);
    return NextResponse.json({ error: "Failed to mark as read" }, { status: 500 });
  }

  // Invalidate the bookings list pages so unread badges clear on next navigation
  revalidatePath("/studio/bookings");
  revalidatePath("/bookings");

  return NextResponse.json({ ok: true });
}
