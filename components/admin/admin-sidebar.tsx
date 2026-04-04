"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ChefHat, Users, ShoppingBag, ChevronLeft, SlidersHorizontal, ClipboardList, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Overview",    href: "/admin/dashboard",    icon: LayoutDashboard },
  { label: "Chefs",       href: "/admin/chefs",         icon: ChefHat },
  { label: "Viewers",     href: "/admin/viewers",       icon: Users },
  { label: "Listings",    href: "/admin/listings",      icon: ShoppingBag },
  { label: "Recruitment", href: "/admin/recruitment",   icon: ClipboardList },
  { label: "Feedback",    href: "/admin/feedback",      icon: MessageSquare },
  { label: "Controls",    href: "/admin/controls",      icon: SlidersHorizontal },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 min-h-screen bg-deep border-r border-raised flex flex-col shrink-0 sticky top-0 h-screen">
      <div className="h-16 flex items-center px-4 border-b border-raised shrink-0">
        <span className="font-serif text-lg font-bold text-ice">Admin</span>
        <Link href="/" className="ml-auto text-mid hover:text-ice transition-colors" title="Back to site">
          <ChevronLeft className="w-4 h-4" />
        </Link>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (href !== "/admin/dashboard" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm font-sans transition-colors",
                active ? "bg-raised text-ice" : "text-mid hover:text-ice hover:bg-slate"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
