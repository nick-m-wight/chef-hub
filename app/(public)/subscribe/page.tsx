import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";
import { SubscribePlans } from "@/components/subscribe/subscribe-plans";

export const dynamic = "force-dynamic";
export const metadata = { title: "ChefHub Premium — Subscribe" };

export default async function SubscribePage() {
  const user = await getCurrentUser();
  let activeSub: { price_cents: number; current_period_end: string | null } | null = null;

  if (user) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("platform_subscriptions")
      .select("price_cents, current_period_end")
      .eq("viewer_id", user.id)
      .in("status", ["active", "canceling"])
      .maybeSingle();
    activeSub = data ?? null;
  }

  return <SubscribePlans activeSub={activeSub} />;
}
