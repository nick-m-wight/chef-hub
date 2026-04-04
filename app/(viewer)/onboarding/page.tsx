import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/utils";
import { OnboardingClient } from "./onboarding-client";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Welcome to ChefHub" };

export default async function OnboardingPage() {
  const user = await requireAuth();

  // Already onboarded — skip to dashboard
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarding_complete, display_name")
    .eq("id", user.id)
    .single();

  if (profile?.onboarding_complete) {
    redirect("/dashboard");
  }

  return <OnboardingClient displayName={profile?.display_name ?? null} />;
}
