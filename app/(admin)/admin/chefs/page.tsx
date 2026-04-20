export const dynamic = "force-dynamic";
import { unstable_noStore as noStore } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { ChefsClient, type ChefRow } from "./chefs-client";

export const metadata = { title: "Chefs — Admin" };

export default async function AdminChefsPage() {
  noStore();
  const admin = createAdminClient();

  const [{ data: chefs }, { data: authData }] = await Promise.all([
    admin
      .from("chefs")
      .select(`
        id, slug, is_approved, is_verified, stripe_account_id,
        background_check_status, servsafe_verified, rating, follower_count,
        created_at,
        profile:profiles!chefs_id_fkey(display_name, username)
      `),
    admin.auth.admin.listUsers({ perPage: 1000 }),
  ]);

  const emailMap = new Map(
    (authData?.users ?? []).map((u) => [u.id, u.email ?? ""])
  );

  const rows: ChefRow[] = (chefs ?? [])
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((c) => {
    const profile = c.profile as unknown as { display_name: string | null; username: string } | null;
    return {
      id: c.id,
      slug: c.slug,
      is_approved: c.is_approved,
      is_verified: c.is_verified,
      stripe_account_id: c.stripe_account_id,
      background_check_status: c.background_check_status,
      servsafe_verified: c.servsafe_verified,
      rating: c.rating,
      follower_count: c.follower_count,
      created_at: c.created_at,
      email: emailMap.get(c.id) ?? "",
      display_name: profile?.display_name ?? null,
      username: profile?.username ?? "",
    };
  });

  return (
    <main className="p-8">
      <ChefsClient chefs={rows} />
    </main>
  );
}
