export const dynamic = "force-dynamic";
import { createAdminClient } from "@/lib/supabase/server";

export const metadata = { title: "Viewers — Admin" };

export default async function AdminViewersPage() {
  const supabase = createAdminClient();

  const { data: viewersRaw } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url, created_at")
    .eq("role", "viewer");

  const viewers = (viewersRaw ?? []).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <main className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Viewers</h1>
        <p className="text-mid text-sm mt-1">{viewers?.length ?? 0} total</p>
      </div>

      <div className="bg-panel border border-raised rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-raised">
              {["Viewer", "Username", "Joined"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-mono text-muted uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-raised">
            {(viewers ?? []).map((v) => (
              <tr key={v.id} className="hover:bg-raised/40 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium text-ice">{v.display_name || v.username}</p>
                </td>
                <td className="px-4 py-3 text-muted font-mono text-xs">@{v.username}</td>
                <td className="px-4 py-3 text-muted font-mono text-xs">
                  {new Date(v.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!viewers || viewers.length === 0) && (
          <div className="py-16 text-center text-muted text-sm">No viewers yet.</div>
        )}
      </div>
    </main>
  );
}
