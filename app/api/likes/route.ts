import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const Schema = z.object({
  target_type: z.enum(["video", "merch", "recipe"]),
  target_id: z.string().uuid(),
});

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = Schema.safeParse(await req.json().catch(() => ({})));
  if (!body.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const { target_type, target_id } = body.data;

  // Check if like exists
  const { data: existing } = await supabase
    .from("likes")
    .select("user_id")
    .eq("user_id", user.id)
    .eq("target_type", target_type)
    .eq("target_id", target_id)
    .maybeSingle();

  if (existing) {
    await supabase.from("likes").delete()
      .eq("user_id", user.id)
      .eq("target_type", target_type)
      .eq("target_id", target_id);
  } else {
    await supabase.from("likes").insert({ user_id: user.id, target_type, target_id });
  }

  // Fetch updated count
  const table = target_type === "video" ? "videos" : target_type === "merch" ? "merch" : "recipes";
  const { data: row } = await supabase
    .from(table)
    .select("like_count")
    .eq("id", target_id)
    .single();

  return NextResponse.json({ liked: !existing, count: row?.like_count ?? 0 });
}
