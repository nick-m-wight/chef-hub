import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";

interface Params { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || user.profile.role !== "chef") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const isDev = process.env.NODE_ENV !== "production" && process.env.DEV_BYPASS_AUTH === "true";
  const supabase = isDev ? createAdminClient() : await createClient();

  const { data: booking } = await supabase
    .from("bookings")
    .select("id, chef_id, status")
    .eq("id", id)
    .maybeSingle();

  if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  if (booking.chef_id !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (booking.status !== "confirmed") return NextResponse.json({ error: "Booking is not confirmed" }, { status: 400 });

  await supabase.from("bookings").update({ status: "completed" }).eq("id", id);

  return NextResponse.json({ success: true });
}
