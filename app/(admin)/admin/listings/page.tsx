export const dynamic = "force-dynamic";
import { createAdminClient } from "@/lib/supabase/server";
import { CheckCircle, Clock, Archive } from "lucide-react";

export const metadata = { title: "Partner Listings — Admin" };

const STATUS_STYLE: Record<string, { label: string; icon: typeof Clock; color: string }> = {
  pending_review: { label: "Pending",  icon: Clock,        color: "text-amber" },
  active:         { label: "Active",   icon: CheckCircle,  color: "text-green" },
  archived:       { label: "Archived", icon: Archive,      color: "text-muted" },
};

export default async function AdminListingsPage() {
  const supabase = createAdminClient();

  const { data: listingsRaw } = await supabase
    .from("partner_listings")
    .select("id, title, brand, category, price_cents, status, click_count, imported_at, product_url");

  const listings = (listingsRaw ?? []).sort(
    (a, b) => new Date(b.imported_at ?? 0).getTime() - new Date(a.imported_at ?? 0).getTime()
  );

  return (
    <main className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Partner Listings</h1>
        <p className="text-mid text-sm mt-1">{listings?.length ?? 0} total</p>
      </div>

      <div className="bg-panel border border-raised rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-raised">
              {["Product", "Brand", "Category", "Price", "Status", "Clicks", "Imported"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-mono text-muted uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-raised">
            {(listings ?? []).map((l) => {
              const s = STATUS_STYLE[l.status] ?? STATUS_STYLE.pending_review;
              const Icon = s.icon;
              return (
                <tr key={l.id} className="hover:bg-raised/40 transition-colors">
                  <td className="px-4 py-3">
                    <a href={l.product_url} target="_blank" rel="noopener noreferrer"
                      className="font-medium text-ice hover:text-signal transition-colors line-clamp-1">
                      {l.title}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-mid text-xs">{l.brand}</td>
                  <td className="px-4 py-3 text-muted text-xs capitalize">{l.category}</td>
                  <td className="px-4 py-3 text-ice text-xs font-mono">
                    ${(l.price_cents / 100).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`flex items-center gap-1 text-xs font-mono ${s.color}`}>
                      <Icon className="w-3 h-3" /> {s.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted text-xs font-mono">{l.click_count ?? 0}</td>
                  <td className="px-4 py-3 text-muted text-xs font-mono">
                    {new Date(l.imported_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {(!listings || listings.length === 0) && (
          <div className="py-16 text-center text-muted text-sm">No partner listings yet.</div>
        )}
      </div>
    </main>
  );
}
