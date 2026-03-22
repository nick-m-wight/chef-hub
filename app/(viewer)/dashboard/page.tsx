import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/utils";
import { Avatar } from "@/components/ui";
import { CheckCircle, Crown, ChefHat, Plus, Flame, UtensilsCrossed, Swords } from "lucide-react";

export const metadata = { title: "Dashboard — ChefHub" };

type ChannelSubRow = {
  status: string;
  price_cents: number;
  current_period_end: string | null;
  chef_id: string;
  chef: {
    slug: string;
    profile: { display_name: string | null; username: string; avatar_url: string | null } | null;
  } | null;
};

type PlatformSubRow = {
  status: string;
  price_cents: number;
  current_period_end: string | null;
};

export default async function ViewerDashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const supabase = await createClient();

  const adminClient = createAdminClient()
  const today = new Date().toISOString().split('T')[0]

  const [{ data: platformSub }, { data: channelSubs }, { data: healthProfile }, { data: todayLogs }] = await Promise.all([
    supabase
      .from("platform_subscriptions")
      .select("status, price_cents, current_period_end")
      .eq("viewer_id", user.id)
      .eq("status", "active")
      .maybeSingle() as unknown as Promise<{ data: PlatformSubRow | null }>,
    supabase
      .from("channel_subscriptions")
      .select("status, price_cents, current_period_end, chef_id, chef:chefs(slug, profile:profiles!chefs_id_fkey(display_name, username, avatar_url))")
      .eq("viewer_id", user.id)
      .eq("status", "active")
      .order("current_period_end", { ascending: true }) as unknown as Promise<{ data: ChannelSubRow[] | null }>,
    adminClient
      .from("user_health_profiles")
      .select("daily_points_budget, current_weight_lbs, goal_weight_lbs")
      .eq("viewer_id", user.id)
      .single(),
    adminClient
      .from("food_logs")
      .select("points")
      .eq("viewer_id", user.id)
      .eq("logged_date", today),
  ]);

  const handleSignOut = async () => {
    "use server";
    const sb = await createClient();
    await sb.auth.signOut();
    redirect("/");
  };

  const displayName = user.profile.display_name || user.profile.username;

  return (
    <div className="min-h-screen pt-6 pb-12 px-4">
      <div className="max-w-3xl mx-auto space-y-8">

        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-serif font-bold text-ice">
            Welcome back, {displayName}.
          </h1>
          <p className="text-mid text-sm mt-1">Manage your subscriptions and account.</p>
        </div>


        {/* Transform */}
        <section>
          <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">Transform</p>
          {healthProfile ? (() => {
            const pointsUsed = (todayLogs ?? []).reduce((s, l) => s + l.points, 0)
            const budget = healthProfile.daily_points_budget
            const remaining = budget - pointsUsed
            const pct = Math.min(100, Math.round((pointsUsed / budget) * 100))
            return (
              <div className="p-5 bg-panel border border-raised rounded-2xl">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-amber" />
                    <span className="text-sm text-ice font-medium">Today&apos;s points</span>
                  </div>
                  <span className={`text-sm font-mono font-bold ${remaining >= 0 ? 'text-green' : 'text-red'}`}>
                    {pointsUsed} / {budget}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-raised overflow-hidden mb-3">
                  <div
                    className={`h-full rounded-full transition-all ${pct >= 100 ? 'bg-red' : pct >= 80 ? 'bg-amber' : 'bg-signal'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex gap-2">
                  <Link
                    href="/transform/log"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-signal text-white rounded-lg text-xs font-sans hover:bg-signal/90 transition-colors"
                  >
                    <UtensilsCrossed className="w-3.5 h-3.5" />
                    Log food
                  </Link>
                  <Link
                    href="/transform"
                    className="flex items-center justify-center px-4 py-2 bg-raised border border-raised text-mid rounded-lg text-xs font-sans hover:text-ice hover:border-slate transition-colors"
                  >
                    Dashboard
                  </Link>
                </div>
              </div>
            )
          })() : (
            <div className="flex items-center justify-between p-5 bg-panel border border-dashed border-raised rounded-2xl">
              <div>
                <p className="text-ice text-sm font-medium">Track your nutrition</p>
                <p className="text-muted text-xs mt-0.5">Set up your points budget and start logging meals</p>
              </div>
              <Link
                href="/transform/setup"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-signal text-white rounded-lg text-xs font-sans hover:bg-signal/90 transition-colors shrink-0"
              >
                <Plus className="w-3 h-3" />
                Set up
              </Link>
            </div>
          )}
        </section>

        {/* Quest World */}
        {user.profile.quest_opted_in !== false && (
          <section>
            <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">Quest</p>
            {user.profile.quest_opted_in === true ? (
              <Link
                href="/quest"
                className="flex items-center gap-4 p-5 bg-panel border border-quest-gold/20 rounded-2xl hover:border-quest-gold/40 transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-quest-gold/10 flex items-center justify-center shrink-0">
                  <Swords className="w-5 h-5 text-quest-gold" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-ice font-medium text-sm">Quest World</p>
                  <p className="text-muted text-xs mt-0.5">Complete daily challenges, earn gear</p>
                </div>
                <span className="text-quest-gold text-sm group-hover:translate-x-0.5 transition-transform">→</span>
              </Link>
            ) : (
              <div className="flex items-center justify-between p-5 bg-panel border border-dashed border-raised rounded-2xl">
                <div>
                  <p className="text-ice text-sm font-medium">Level up your cooking</p>
                  <p className="text-muted text-xs mt-0.5">Daily quests, gear unlocks, chef leaderboards</p>
                </div>
                <Link
                  href="/quest"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-quest-gold/10 border border-quest-gold/30 text-quest-gold rounded-lg text-xs font-sans hover:bg-quest-gold/20 transition-colors shrink-0"
                >
                  Try it
                </Link>
              </div>
            )}
          </section>
        )}

        {/* ChefHub Premium */}
        <section>
          <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">ChefHub Premium</p>
          {platformSub ? (
            <div className="flex items-center gap-4 p-5 bg-panel border border-raised rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-signal/10 flex items-center justify-center shrink-0">
                <Crown className="w-5 h-5 text-signal" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-ice font-medium text-sm">
                  Premium{platformSub.price_cents === 1300 ? "+" : ""} — ${(platformSub.price_cents / 100).toFixed(0)}/mo
                </p>
                {platformSub.current_period_end && (
                  <p className="text-muted text-xs mt-0.5">
                    Renews {new Date(platformSub.current_period_end).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-green text-xs font-mono">
                <CheckCircle className="w-3.5 h-3.5" />
                Active
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between p-5 bg-panel border border-dashed border-raised rounded-2xl">
              <div>
                <p className="text-ice text-sm font-medium">No active subscription</p>
                <p className="text-muted text-xs mt-0.5">Unlock all content for $9–$13/mo</p>
              </div>
              <Link
                href="/subscribe"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-signal text-white rounded-lg text-xs font-sans hover:bg-signal/90 transition-colors shrink-0"
              >
                <Plus className="w-3 h-3" />
                Subscribe
              </Link>
            </div>
          )}
        </section>

        {/* Chef Channel Subscriptions */}
        <section>
          <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">
            Chef Channels
            {channelSubs && channelSubs.length > 0 && (
              <span className="ml-2 text-muted/60">{channelSubs.length}</span>
            )}
          </p>

          {channelSubs && channelSubs.length > 0 ? (
            <ul className="space-y-2">
              {channelSubs.map((sub) => {
                const profile = sub.chef?.profile;
                const name = profile?.display_name || profile?.username || "Chef";
                const slug = sub.chef?.slug;
                return (
                  <li key={sub.chef_id}>
                    <Link
                      href={slug ? `/chef/${slug}` : "#"}
                      className="flex items-center gap-3 p-4 bg-panel border border-raised rounded-xl hover:border-slate transition-colors"
                    >
                      <Avatar
                        src={profile?.avatar_url ?? null}
                        alt={name}
                        fallback={name}
                        size="sm"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-ice text-sm font-medium truncate">{name}</p>
                        <p className="text-muted text-xs">
                          ${(sub.price_cents / 100).toFixed(0)}/mo
                          {sub.current_period_end && (
                            <> · renews {new Date(sub.current_period_end).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 text-green text-xs font-mono shrink-0">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Active
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex items-center justify-between p-5 bg-panel border border-dashed border-raised rounded-2xl">
              <div>
                <p className="text-ice text-sm font-medium">No channel subscriptions</p>
                <p className="text-muted text-xs mt-0.5">Support a chef to unlock their exclusive content</p>
              </div>
              <Link
                href="/watch"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-panel border border-raised text-mid rounded-lg text-xs font-sans hover:text-ice hover:border-slate transition-colors shrink-0"
              >
                <ChefHat className="w-3 h-3" />
                Browse chefs
              </Link>
            </div>
          )}
        </section>

        {/* Account */}
        <section>
          <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">Account</p>
          <div className="p-5 bg-panel border border-raised rounded-2xl space-y-3">
            <div className="flex items-center gap-3">
              <Avatar
                src={null}
                alt={displayName}
                fallback={displayName}
                size="sm"
              />
              <div>
                <p className="text-ice text-sm font-medium">{displayName}</p>
                <p className="text-muted text-xs">{user.email}</p>
              </div>
            </div>
            <div className="border-t border-raised pt-3">
              <form action={handleSignOut}>
                <button
                  type="submit"
                  className="text-sm text-muted hover:text-red transition-colors font-sans"
                >
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
