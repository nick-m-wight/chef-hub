import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/server";
import { CUISINES } from "@/lib/constants/cuisines";

const Schema = z.object({
  cuisines: z.array(z.enum(CUISINES as unknown as [string, ...string[]])).max(CUISINES.length),
});

export async function POST(req: NextRequest) {
  const user = await requireAuth().catch(() => null);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { cuisines } = parsed.data;
  const admin = createAdminClient();

  // Save preferences and mark onboarding complete
  await admin
    .from("profiles")
    .update({ preferred_cuisines: cuisines, onboarding_complete: true })
    .eq("id", user.id);

  // Auto-follow up to 3 approved chefs that share any selected cuisine
  if (cuisines.length > 0) {
    const { data: matchingChefs } = await admin
      .from("chefs")
      .select("id, cuisines")
      .eq("is_approved", true)
      .not("cuisines", "is", null)
      .limit(50);

    // Score by overlap count, pick top 3
    const scored = (matchingChefs ?? [])
      .map((chef) => ({
        id: chef.id,
        overlap: (chef.cuisines as string[]).filter((c) => cuisines.includes(c)).length,
      }))
      .filter((c) => c.overlap > 0)
      .sort((a, b) => b.overlap - a.overlap)
      .slice(0, 3);

    if (scored.length > 0) {
      await admin.from("follows").upsert(
        scored.map((c) => ({ viewer_id: user.id, chef_id: c.id })),
        { onConflict: "viewer_id,chef_id" }
      );
    }
  }

  return NextResponse.json({ ok: true });
}
