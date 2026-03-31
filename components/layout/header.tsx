import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui";
import { UserMenu } from "./user-menu";
import { NotificationBell } from "./notification-bell";
import { Search, Tv2 } from "lucide-react";

export async function Header() {
  const user = await getCurrentUser();
  const isChef = user?.profile?.role === "chef";

  let notifications: { id: string; type: "chef_live" | "new_video"; title: string; body: string | null; link: string | null; read: boolean; created_at: string }[] = [];
  if (user) {
    const admin = createAdminClient();
    const { data } = await admin
      .from("notifications")
      .select("id, type, title, body, link, read, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);
    notifications = (data ?? []) as typeof notifications;
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-raised bg-bg/80 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="text-2xl font-serif font-bold text-ice">ChefHub</span>
        </Link>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <Link href="/watch" className="text-sm font-sans text-mid hover:text-ice transition-colors">
            Watch
          </Link>
          <Link href="/watch?tab=chefs" className="text-sm font-sans text-mid hover:text-ice transition-colors">
            Chefs
          </Link>
          <Link href="/shop" className="text-sm font-sans text-mid hover:text-ice transition-colors">
            Shop
          </Link>
          <Link href="/transform" className="text-sm font-sans text-mid hover:text-ice transition-colors">
            Transform
          </Link>
          <Link href="/about" className="text-sm font-sans text-mid hover:text-ice transition-colors">
            About
          </Link>
          {user?.profile?.quest_opted_in === true && (
            <Link href="/quest" className="text-sm font-sans text-quest-gold hover:text-amber transition-colors">
              Quest
            </Link>
          )}
          <Link href="/subscribe" className="text-sm font-sans text-signal hover:text-sky transition-colors">
            Premium
          </Link>
        </nav>

        {/* Search */}
        <div className="hidden lg:flex flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              type="text"
              placeholder="Search chefs, cuisines..."
              className="w-full h-10 pl-10 pr-4 rounded-lg bg-panel border border-raised text-ice placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-signal"
              disabled
            />
          </div>
        </div>

        {/* Auth / Studio */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <>
              {isChef && (
                <Link
                  href="/studio"
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-signal/10 border border-signal/30 text-signal rounded-lg text-sm font-sans hover:bg-signal/20 transition-colors"
                >
                  <Tv2 className="w-3.5 h-3.5" />
                  Studio
                </Link>
              )}
              <NotificationBell userId={user.id} initialNotifications={notifications} />
              <UserMenu profile={user.profile} chefSlug={user.chef?.slug ?? null} />
            </>
          ) : (
            <>
              <Link href="/sign-in">
                <Button variant="ghost" size="sm">Sign In</Button>
              </Link>
              <Link href="/sign-up">
                <Button variant="primary" size="sm">Sign Up</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
