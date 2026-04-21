import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // If an explicit next param was provided (e.g. password reset), honour it directly
      if (next !== "/") {
        return NextResponse.redirect(`${origin}${next}`);
      }

      // Otherwise redirect based on role
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role, onboarding_complete")
          .eq("id", user.id)
          .single();

        if (profile) {
          if (profile.role === "chef") {
            return NextResponse.redirect(`${origin}/studio/profile`);
          } else if (profile.role === "admin") {
            return NextResponse.redirect(`${origin}/admin/dashboard`);
          } else if (!profile.onboarding_complete) {
            return NextResponse.redirect(`${origin}/onboarding`);
          } else {
            return NextResponse.redirect(`${origin}/dashboard`);
          }
        }
      }

      return NextResponse.redirect(`${origin}/`);
    }
  }

  // Return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}
