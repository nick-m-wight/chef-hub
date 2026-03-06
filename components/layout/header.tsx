import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/utils";
import { Button } from "@/components/ui";
import { UserMenu } from "./user-menu";
import { Search } from "lucide-react";

export async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-raised bg-bg/80 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl font-serif font-bold">ChefHub</span>
        </Link>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            href="/watch"
            className="text-sm font-medium hover:text-signal transition-colors"
          >
            Watch
          </Link>
          <Link
            href="/watch?tab=chefs"
            className="text-sm font-medium hover:text-signal transition-colors"
          >
            Chefs
          </Link>
        </nav>

        {/* Search Bar (UI only for Phase 1) */}
        <div className="hidden lg:flex flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              type="text"
              placeholder="Search chefs, cuisines..."
              className="w-full h-10 pl-10 pr-4 rounded-lg bg-panel border border-muted text-ice placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-signal"
              disabled
            />
          </div>
        </div>

        {/* Auth State */}
        <div className="flex items-center gap-4">
          {user ? (
            <UserMenu profile={user.profile} />
          ) : (
            <>
              <Link href="/sign-in">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button variant="primary" size="sm">
                  Sign Up
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
