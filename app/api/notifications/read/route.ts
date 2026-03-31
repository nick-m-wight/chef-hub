import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/server";

const Schema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(100).optional(),
  // if ids omitted, marks all unread as read
});

export async function POST(req: NextRequest) {
  const user = await requireAuth().catch(() => null);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { ids } = Schema.parse(body);

  const admin = createAdminClient();

  let query = admin
    .from("notifications")
    .update({ read: true })
    .eq("user_id", user.id)
    .eq("read", false);

  if (ids && ids.length > 0) {
    query = query.in("id", ids);
  }

  await query;

  return NextResponse.json({ ok: true });
}
