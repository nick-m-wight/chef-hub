import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Badge, Button } from "@/components/ui";
import Link from "next/link";
import { Calendar, Eye, Play } from "lucide-react";
import { formatNumber } from "@/lib/utils/slug";

interface VideoPageProps {
  params: Promise<{ id: string }>;
}

export default async function VideoPage({ params }: VideoPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: video, error } = await supabase
    .from("videos")
    .select(`
      *,
      chef:chefs(*, profile:profiles!chefs_id_fkey(*))
    `)
    .eq("id", id)
    .single();

  if (error || !video) {
    notFound();
  }

  const tierVariant = {
    signature: "signature" as const,
    tasting: "tasting" as const,
    feature: "feature" as const,
    reserved: "reserved" as const,
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Video Player Placeholder */}
        <div className="aspect-video bg-raised rounded-lg mb-8 flex items-center justify-center border border-muted">
          <div className="text-center space-y-4">
            <Play className="w-16 h-16 mx-auto text-signal" />
            <div>
              <h3 className="text-xl font-semibold mb-2">Video Player Coming Soon</h3>
              <p className="text-mid">
                Phase 2 will add Mux video integration for live streaming and VOD playback
              </p>
            </div>
          </div>
        </div>

        {/* Video Info */}
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {video.is_live && (
                <Badge variant="live">LIVE</Badge>
              )}
              {video.cuisine && (
                <Badge variant="cuisine">{video.cuisine}</Badge>
              )}
              {video.tier && video.tier !== "free" && (
                <Badge variant={tierVariant[video.tier]}>{video.tier}</Badge>
              )}
            </div>

            <h1 className="text-4xl font-serif font-bold mb-3">
              {video.title}
            </h1>

            <div className="flex items-center gap-4 text-mid mb-4">
              <Link
                href={`/chef/${video.chef?.slug}`}
                className="hover:text-ice transition-colors"
              >
                {video.chef?.profile?.display_name || video.chef?.profile?.username}
              </Link>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                <span>{formatNumber(video.view_count)} views</span>
              </div>
              {video.published_at && (
                <>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(video.published_at).toLocaleDateString()}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Description */}
          {video.description && (
            <div className="bg-panel rounded-lg border border-raised p-6">
              <h2 className="font-semibold mb-2">About this video</h2>
              <p className="text-mid leading-relaxed">{video.description}</p>
            </div>
          )}

          {/* Chef Info */}
          <div className="bg-panel rounded-lg border border-raised p-6">
            <h2 className="font-semibold mb-4">About the Chef</h2>
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <h3 className="font-serif text-xl font-semibold mb-2">
                  {video.chef?.profile?.display_name || video.chef?.profile?.username}
                </h3>
                {video.chef?.tagline && (
                  <p className="text-mid italic mb-3">{video.chef.tagline}</p>
                )}
                <Link href={`/chef/${video.chef?.slug}`}>
                  <Button variant="primary" size="sm">
                    View Chef Profile
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
