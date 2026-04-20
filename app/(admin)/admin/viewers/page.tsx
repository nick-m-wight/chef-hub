export const dynamic = "force-dynamic";
import { unstable_noStore as noStore } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { ViewersClient, type ViewerRow } from "./viewers-client";

export const metadata = { title: "Viewers — Admin" };

export default async function AdminViewersPage() {
  noStore();
  const admin = createAdminClient();

  const [{ data: profiles }, { data: authData }] = await Promise.all([
    admin
      .from("profiles")
      .select("id, username, display_name, avatar_url, created_at")
      .eq("role", "viewer"),
    admin.auth.admin.listUsers({ perPage: 1000 }),
  ]);

  const emailMap = new Map(
    (authData?.users ?? []).map((u) => [u.id, u.email ?? ""])
  );

  const viewers: ViewerRow[] = (profiles ?? [])
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((p) => ({
    ...p,
    display_name: p.display_name ?? null,
    avatar_url: p.avatar_url ?? null,
    email: emailMap.get(p.id) ?? "",
  }));

  return (
    <main className="p-8">
      <ViewersClient viewers={viewers} />
    </main>
  );
}
