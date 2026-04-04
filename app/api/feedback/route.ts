import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient, createClient } from "@/lib/supabase/server";

const Schema = z.object({
  type: z.enum(["bug", "feature", "praise"]),
  subject: z.string().min(3).max(120),
  body: z.string().min(10).max(3000),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 }
    );
  }

  // Attach user info if logged in (anonymous submissions are allowed)
  let userId: string | null = null;
  let userRole: string | null = null;

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      userId = user.id;
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      userRole = profile?.role ?? null;
    }
  } catch {
    // anonymous — fine
  }

  const admin = createAdminClient();
  const { error } = await admin.from("feedback").insert({
    user_id: userId,
    user_role: userRole,
    type: parsed.data.type,
    subject: parsed.data.subject,
    body: parsed.data.body,
  });

  if (error) {
    console.error("[feedback] Insert error:", error);
    return NextResponse.json({ error: "Failed to submit feedback" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
