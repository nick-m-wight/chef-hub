import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";

const schema = z.object({
  chef_id: z.string().uuid(),
  booking_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  start_time: z.string().regex(/^\d{2}:\d{2}$/),
  guest_count: z.number().int().min(1).max(50),
  address: z.string().min(3, "Please enter a valid address").max(300),
  menu_notes: z.string().max(1000).optional(),
  estimated_hours: z.number().min(1).max(8).default(2),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Dev bypass — mock user doesn't exist in DB, return fake success
  if (process.env.NODE_ENV !== "production" && process.env.DEV_BYPASS_AUTH === "true") {
    const body = await req.json();
    return NextResponse.json({ bookingId: "dev-booking-001", depositCents: 0, totalCents: 0 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid data" }, { status: 400 });
  }

  const { chef_id, booking_date, start_time, guest_count, address, menu_notes, estimated_hours } = parsed.data;

  const supabase = await createClient();

  // Get chef base rate
  const { data: chef } = await supabase
    .from("chefs")
    .select("base_rate, is_approved")
    .eq("id", chef_id)
    .maybeSingle();

  if (!chef || !chef.is_approved) {
    return NextResponse.json({ error: "Chef not found" }, { status: 404 });
  }

  const chefRateCents = chef.base_rate ?? 15000;
  const totalCents = chefRateCents * estimated_hours;
  const depositCents = Math.round(totalCents * 0.5); // 50% deposit

  const { data: booking, error } = await supabase
    .from("bookings")
    .insert({
      viewer_id: user.id,
      chef_id,
      status: "pending",
      booking_date,
      start_time,
      guest_count,
      address,
      menu_notes: menu_notes ?? null,
      chef_rate_cents: chefRateCents,
      deposit_cents: depositCents,
      total_cents: totalCents,
    })
    .select("id")
    .single();

  if (error) {
    console.error("[bookings/create]", error);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }

  return NextResponse.json({ bookingId: booking.id, depositCents, totalCents });
}
