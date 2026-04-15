import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";

interface Params { params: Promise<{ id: string }> }

const schema = z.object({ body: z.string().min(1).max(2000) });

export async function POST(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid message" }, { status: 400 });

  // Use admin client so RLS on the insert doesn't silently drop the row.
  // Participation is enforced here in the app layer.
  const admin = createAdminClient();

  const { data: booking } = await admin
    .from("bookings")
    .select("id, viewer_id, chef_id")
    .eq("id", id)
    .maybeSingle();

  if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  if (booking.viewer_id !== user.id && booking.chef_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data: message, error } = await admin
    .from("booking_messages")
    .insert({ booking_id: id, sender_id: user.id, body: parsed.data.body })
    .select("id, sender_id, body, created_at")
    .single();

  if (error) {
    console.error("[message POST] insert failed:", error);
    return NextResponse.json({ error: "Failed to send" }, { status: 500 });
  }
  return NextResponse.json({ message });
}

export async function GET(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isDev = process.env.NODE_ENV !== "production" && process.env.DEV_BYPASS_AUTH === "true";
  const supabase = isDev ? createAdminClient() : await createClient();
  const admin = createAdminClient();

  const { data: booking } = await supabase
    .from("bookings")
    .select("id, viewer_id, chef_id")
    .eq("id", id)
    .maybeSingle();

  if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (booking.viewer_id !== user.id && booking.chef_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const otherPartyId = booking.viewer_id === user.id ? booking.chef_id : booking.viewer_id;

  const [messagesRes, readRes] = await Promise.all([
    supabase
      .from("booking_messages")
      .select("id, sender_id, body, created_at")
      .eq("booking_id", id)
      .order("created_at", { ascending: true }),
    admin
      .from("booking_reads")
      .select("last_read_at")
      .eq("booking_id", id)
      .eq("user_id", otherPartyId)
      .maybeSingle(),
  ]);

  return NextResponse.json({
    messages: messagesRes.data ?? [],
    otherPartyReadAt: readRes.data?.last_read_at ?? null,
  });
}
