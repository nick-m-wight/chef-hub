import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireChef } from "@/lib/auth/utils";
import { EditVideo } from "@/components/studio/edit-video";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditVideoPage({ params }: Props) {
  const { id } = await params;
  const user = await requireChef();
  if (!user) redirect("/sign-in");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("videos")
    .select("id, title, description, cuisine, tier, price_cents, published_at, mux_playback_id, thumbnail_url")
    .eq("id", id)
    .eq("chef_id", user.chef!.id)
    .single();

  if (error || !data) notFound();

  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl">
      <EditVideo video={data} />
    </div>
  );
}
