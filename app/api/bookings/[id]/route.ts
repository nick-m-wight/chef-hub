import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";

interface Params { params: Promise<{ id: string }> }

const menuItemSchema = z.object({
  id: z.string().min(1).max(100),
  course: z.string().min(1).max(50),
  name: z.string().min(1).max(200),
  notes: z.string().max(500).optional(),
});

const schema = z.object({
  booking_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  start_time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  guest_count: z.number().int().min(1).max(50).optional(),
  address: z.string().min(3).max(300).optional(),
  menu_notes: z.string().max(1000).optional(),
  estimated_hours: z.number().min(1).max(12).optional(),
  menu_items: z.array(menuItemSchema).max(40).optional(),
  dietary_notes: z.string().max(1000).optional(),
  chef_notes: z.string().max(5000).optional(),
});

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || user.profile.role !== "chef") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const isDev = process.env.NODE_ENV !== "production" && process.env.DEV_BYPASS_AUTH === "true";
  const supabase = isDev ? createAdminClient() : await createClient();

  const { data: booking } = await supabase
    .from("bookings")
    .select("id, chef_id, chef_rate_cents")
    .eq("id", id)
    .maybeSingle();

  if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (booking.chef_id !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const updates: Record<string, unknown> = { ...parsed.data };

  // Recalculate totals if hours changed
  if (parsed.data.estimated_hours !== undefined) {
    const total = booking.chef_rate_cents * parsed.data.estimated_hours;
    updates.total_cents = total;
    updates.deposit_cents = Math.round(total * 0.5);
  }

  const { error } = await supabase.from("bookings").update(updates).eq("id", id);
  if (error) return NextResponse.json({ error: "Failed to update" }, { status: 500 });

  return NextResponse.json({ success: true });
}
