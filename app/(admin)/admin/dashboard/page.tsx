export const dynamic = "force-dynamic";
import { unstable_noStore as noStore } from "next/cache";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/server";
import { Users, ChefHat, Clock, CheckCircle } from "lucide-react";

export const metadata = { title: "Admin — ChefHub" };

export default async function AdminDashboardPage() {
  noStore();
  const supabase = createAdminClient();

  const [
    { count: totalChefs },
    { count: pendingChefs },
    { count: totalViewers },
    { count: pendingListings },
  ] = await Promise.all([
    supabase.from("chefs").select("*", { count: "exact", head: true }),
    supabase.from("chefs").select("*", { count: "exact", head: true }).eq("is_approved", false),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "viewer"),
    supabase.from("partner_listings").select("*", { count: "exact", head: true }).eq("status", "pending_review"),
  ]);

  const stats = [
    { label: "Total Chefs",        value: totalChefs ?? 0,    icon: ChefHat,     color: "text-signal", href: "/admin/chefs" },
    { label: "Pending Approval",   value: pendingChefs ?? 0,  icon: Clock,       color: "text-amber",  href: "/admin/chefs" },
    { label: "Total Viewers",      value: totalViewers ?? 0,  icon: Users,       color: "text-sky",    href: "/admin/viewers" },
    { label: "Listings to Review", value: pendingListings ?? 0, icon: CheckCircle, color: "text-green", href: "/admin/listings" },
  ];

  return (
    <main className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Overview</h1>
        <p className="text-mid text-sm mt-1">Platform health at a glance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, href }) => (
          <Link
            key={label}
            href={href}
            className="bg-panel border border-raised rounded-xl p-5 hover:border-signal/50 hover:bg-raised/40 transition-colors group"
          >
            <div className="flex items-center gap-2 mb-3">
              <Icon className={`w-4 h-4 ${color}`} />
              <span className="text-xs font-mono text-muted uppercase tracking-wider">{label}</span>
            </div>
            <p className={`text-3xl font-serif font-bold text-ice group-hover:${color} transition-colors`}>
              {value.toLocaleString()}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
