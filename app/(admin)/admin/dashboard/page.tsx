export const dynamic = "force-dynamic";
import { unstable_noStore as noStore } from "next/cache";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/server";
import { Users, ChefHat, Clock, CheckCircle, FileText, PhoneCall, ShieldCheck, UserCheck } from "lucide-react";

export const metadata = { title: "Admin — ChefHub" };

export default async function AdminDashboardPage() {
  noStore();
  const supabase = createAdminClient();

  const [
    { count: totalChefs },
    { count: pendingChefs },
    { count: totalViewers },
    { count: pendingListings },
    { count: appliedCount },
    { count: scoringCount },
    { count: callCount },
    { count: checkedCount },
  ] = await Promise.all([
    supabase.from("chefs").select("id", { count: "exact", head: true }),
    supabase.from("chefs").select("id", { count: "exact", head: true }).eq("is_approved", false),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "viewer"),
    supabase.from("partner_listings").select("id", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("chef_applications").select("id", { count: "exact", head: true }).eq("stage", "applied"),
    supabase.from("chef_applications").select("id", { count: "exact", head: true }).eq("stage", "scored"),
    supabase.from("chef_applications").select("id", { count: "exact", head: true }).eq("stage", "called"),
    supabase.from("chef_applications").select("id", { count: "exact", head: true }).eq("stage", "checked"),
  ]);

  const platformStats = [
    { label: "Total Chefs",        value: totalChefs ?? 0,      icon: ChefHat,     color: "text-signal", href: "/admin/chefs" },
    { label: "Pending Approval",   value: pendingChefs ?? 0,    icon: Clock,       color: "text-amber",  href: "/admin/chefs" },
    { label: "Total Viewers",      value: totalViewers ?? 0,    icon: Users,       color: "text-sky",    href: "/admin/viewers" },
    { label: "Listings to Review", value: pendingListings ?? 0, icon: CheckCircle, color: "text-green",  href: "/admin/listings" },
  ];

  const recruitmentStats = [
    { label: "New Applications",  value: appliedCount ?? 0,  icon: FileText,    color: "text-sky" },
    { label: "AI Scored",         value: scoringCount ?? 0,  icon: CheckCircle, color: "text-signal" },
    { label: "Call Complete",     value: callCount ?? 0,     icon: PhoneCall,   color: "text-amber" },
    { label: "Ready to Approve",  value: checkedCount ?? 0,  icon: ShieldCheck, color: "text-green" },
  ];

  return (
    <main className="p-8 space-y-10">
      <div>
        <h1 className="text-2xl font-serif font-bold text-ice">Overview</h1>
        <p className="text-mid text-sm mt-1">Platform health at a glance</p>
      </div>

      <div className="space-y-3">
        <h2 className="text-xs font-mono text-muted uppercase tracking-wider">Platform</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {platformStats.map(({ label, value, icon: Icon, color, href }) => (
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
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono text-muted uppercase tracking-wider">Recruitment Pipeline</h2>
          <Link href="/admin/recruitment" className="text-xs font-mono text-signal hover:text-sky transition-colors">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {recruitmentStats.map(({ label, value, icon: Icon, color }) => (
            <Link
              key={label}
              href="/admin/recruitment"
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
      </div>
    </main>
  );
}
