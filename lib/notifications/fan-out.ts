import { createAdminClient } from "@/lib/supabase/server";

interface NotifyFollowersOpts {
  chefId: string;
  type: "chef_live" | "new_video";
  title: string;
  body: string;
  link: string;
}

/**
 * Fan out a notification to all followers of a chef.
 * Uses the admin client — called server-side only.
 */
export async function notifyFollowers(opts: NotifyFollowersOpts): Promise<void> {
  const admin = createAdminClient();

  const { data: followers } = await admin
    .from("follows")
    .select("viewer_id")
    .eq("chef_id", opts.chefId);

  if (!followers || followers.length === 0) return;

  const rows = followers.map((f) => ({
    user_id: f.viewer_id,
    type: opts.type,
    title: opts.title,
    body: opts.body,
    link: opts.link,
  }));

  // Insert in batches of 500 to avoid payload limits
  for (let i = 0; i < rows.length; i += 500) {
    await admin.from("notifications").insert(rows.slice(i, i + 500));
  }
}
