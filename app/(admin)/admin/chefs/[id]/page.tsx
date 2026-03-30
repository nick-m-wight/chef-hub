import { notFound } from "next/navigation";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/server";
import { ChefEditForm } from "@/components/admin/chef-edit-form";
import { ArrowLeft, ExternalLink } from "lucide-react";

interface Props { params: Promise<{ id: string }> }

export default async function AdminChefDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = createAdminClient();

  const { data } = await supabase
    .from("chefs")
    .select(`
      id, slug, tagline, location, base_rate, cuisines,
      is_approved, is_verified, servsafe_verified,
      background_check_status, restream_add_on,
      stripe_account_id, mux_stream_key, mux_stream_id,
      rating, total_reviews, follower_count, created_at,
      profile:profiles!chefs_id_fkey(display_name, username, avatar_url, bio)
    `)
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();

  const profile = data.profile as unknown as {
    display_name: string | null;
    username: string;
    avatar_url: string | null;
    bio: string | null;
  } | null;

  const chef = { ...data, profile };
  const displayName = profile?.display_name || profile?.username || "Chef";

  return (
    <main className="p-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/admin/chefs"
          className="flex items-center gap-1.5 text-mid hover:text-ice transition-colors text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Chefs
        </Link>
        <span className="text-raised">/</span>
        <h1 className="text-2xl font-serif font-bold text-ice">{displayName}</h1>
        {chef.slug && (
          <Link
            href={`/chef/${chef.slug}`}
            target="_blank"
            className="ml-auto flex items-center gap-1.5 text-muted hover:text-ice transition-colors text-xs font-mono"
          >
            View profile <ExternalLink className="w-3 h-3" />
          </Link>
        )}
      </div>

      {/* Read-only metadata */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { label: "Followers",    value: (chef.follower_count ?? 0).toLocaleString() },
          { label: "Rating",       value: chef.rating ? `${chef.rating.toFixed(1)} (${chef.total_reviews})` : "—" },
          { label: "Joined",       value: new Date(chef.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-panel border border-raised rounded-xl p-4">
            <p className="text-xs font-mono text-muted uppercase tracking-wider mb-1">{label}</p>
            <p className="text-ice font-medium text-sm">{value}</p>
          </div>
        ))}
      </div>

      {/* Edit form */}
      <ChefEditForm chef={chef} profile={profile} />
    </main>
  );
}
