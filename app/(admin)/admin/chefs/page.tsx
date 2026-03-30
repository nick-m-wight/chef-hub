export const dynamic = "force-dynamic";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/server";
import { CheckCircle, XCircle, Clock } from "lucide-react";

export const metadata = { title: "Chefs — Admin" };

export default async function AdminChefsPage() {
  const supabase = createAdminClient();

  const { data: chefsRaw } = await supabase
    .from("chefs")
    .select(`
      id, slug, is_approved, is_verified, stripe_account_id,
      background_check_status, servsafe_verified, rating, follower_count,
      location, created_at,
      profile:profiles!chefs_id_fkey(display_name, username, avatar_url, email:id)
    `);

  const chefs = (chefsRaw ?? []).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <main className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-ice">Chefs</h1>
          <p className="text-mid text-sm mt-1">{chefs?.length ?? 0} total</p>
        </div>
      </div>

      <div className="bg-panel border border-raised rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-raised">
              {["Chef", "Status", "Stripe", "Background", "ServSafe", "Followers", "Rating", "Joined"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-mono text-muted uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-raised">
            {(chefs ?? []).map((chef) => {
              const profile = chef.profile as unknown as { display_name: string | null; username: string; avatar_url: string | null } | null;
              const name = profile?.display_name || profile?.username || "—";
              return (
                <tr key={chef.id} className="hover:bg-raised/40 transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/admin/chefs/${chef.id}`} className="hover:text-signal transition-colors">
                      <p className="font-medium text-ice">{name}</p>
                      <p className="text-muted text-xs font-mono">@{profile?.username}</p>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    {chef.is_approved ? (
                      <span className="flex items-center gap-1 text-green text-xs font-mono">
                        <CheckCircle className="w-3 h-3" /> Approved
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-amber text-xs font-mono">
                        <Clock className="w-3 h-3" /> Pending
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {chef.stripe_account_id ? (
                      <span className="text-green text-xs font-mono">Connected</span>
                    ) : (
                      <span className="text-muted text-xs font-mono">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-mono capitalize ${
                      chef.background_check_status === "clear" ? "text-green" :
                      chef.background_check_status === "pending" ? "text-amber" :
                      "text-red"
                    }`}>
                      {chef.background_check_status ?? "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {chef.servsafe_verified ? (
                      <CheckCircle className="w-4 h-4 text-green" />
                    ) : (
                      <XCircle className="w-4 h-4 text-muted" />
                    )}
                  </td>
                  <td className="px-4 py-3 text-mid font-mono text-xs">
                    {(chef.follower_count ?? 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-mid font-mono text-xs">
                    {chef.rating ? chef.rating.toFixed(1) : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted font-mono text-xs">
                    {new Date(chef.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {(!chefs || chefs.length === 0) && (
          <div className="py-16 text-center text-muted text-sm">No chefs yet.</div>
        )}
      </div>
    </main>
  );
}
