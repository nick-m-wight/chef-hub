import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function roleRedirect(supabase: Awaited<ReturnType<typeof createClient>>, origin: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(`${origin}/`);
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, onboarding_complete")
    .eq("id", user.id)
    .single();
  if (!profile) return NextResponse.redirect(`${origin}/`);
  if (profile.role === "chef") return NextResponse.redirect(`${origin}/studio/profile`);
  if (profile.role === "admin") return NextResponse.redirect(`${origin}/admin/dashboard`);
  if (!profile.onboarding_complete) return NextResponse.redirect(`${origin}/onboarding`);
  return NextResponse.redirect(`${origin}/dashboard`);
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const next = searchParams.get("next") ?? "/";

  const supabase = await createClient();

  // PKCE flow — OAuth, magic link, or password reset via app forgot-password page
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (type === "recovery") return NextResponse.redirect(`${origin}/reset-password`);
      if (next !== "/") return NextResponse.redirect(`${origin}${next}`);
      return roleRedirect(supabase, origin);
    }
  }

  // Token-hash OTP flow — used when Supabase dashboard sends a recovery email
  // directly (the link contains token_hash + type instead of a PKCE code)
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type: type as "recovery" | "signup" | "invite" | "email" | "magiclink" | "email_change",
      token_hash: tokenHash,
    });
    if (!error) {
      if (type === "recovery") return NextResponse.redirect(`${origin}/reset-password`);
      if (next !== "/") return NextResponse.redirect(`${origin}${next}`);
      return roleRedirect(supabase, origin);
    }
  }

  return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}
