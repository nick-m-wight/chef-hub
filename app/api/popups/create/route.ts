import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";

const schema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  location: z.string().min(1).max(300),
  event_date: z.string().datetime(),
  ticket_price_cents: z.number().int().min(100),
  total_seats: z.number().int().min(1).max(500),
  wine_pairing_available: z.boolean().default(false),
  wine_pairing_price_cents: z.number().int().min(0).optional(),
  is_featured: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.profile.role !== "chef" || !user.chef?.is_approved) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid data" }, { status: 400 });
  }

  const isDev = process.env.NODE_ENV !== "production" && process.env.DEV_BYPASS_AUTH === "true";
  const supabase = isDev ? createAdminClient() : await createClient();

  const { data: popup, error } = await supabase
    .from("popups")
    .insert({
      chef_id: user.id,
      ...parsed.data,
      seats_remaining: parsed.data.total_seats,
    })
    .select("id")
    .single();

  if (error) {
    console.error("[popups/create]", error);
    return NextResponse.json({ error: "Failed to create popup" }, { status: 500 });
  }

  return NextResponse.json({ popupId: popup.id });
}
