import Link from "next/link";
import { Badge, LiveIndicator } from "@/components/ui";
import { formatDuration, formatNumber } from "@/lib/utils/slug";
import { Eye, Heart } from "lucide-react";
import type { Database } from "@/types/database";

type Video = Database["public"]["Tables"]["videos"]["Row"];

interface VideoCardProps {
  video: Video;
  chefName?: string;
  chefSlug?: string;
}

export function VideoCard({ video, chefName, chefSlug }: VideoCardProps) {
  const tierVariant = {
    signature: "signature" as const,
    tasting: "tasting" as const,
    feature: "feature" as const,
    reserved: "reserved" as const,
  };

  return (
    <Link
      href={`/watch/${video.id}`}
      className="group block bg-panel rounded-lg overflow-hidden border border-raised hover:border-signal hover:scale-[1.02] transition-all"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-raised">
        {(video.thumbnail_url || video.mux_playback_id) ? (
          <img
            src={
              video.thumbnail_url ??
              `https://image.mux.com/${video.mux_playback_id}/thumbnail.jpg${video.is_live ? '' : '?time=5'}`
            }
            alt={video.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted text-xs font-mono">
            No thumbnail
          </div>
        )}

        {/* Tier Badge (top-left) */}
        {video.tier && video.tier !== "free" && (
          <div className="absolute top-2 left-2">
            <Badge variant={tierVariant[video.tier]} className="text-[10px]">
              {video.tier}
            </Badge>
          </div>
        )}

        {/* Live Indicator or Duration (bottom-right) */}
        {video.is_live ? (
          <div className="absolute bottom-2 right-2">
            <LiveIndicator />
          </div>
        ) : video.duration_seconds ? (
          <div className="absolute bottom-2 right-2 bg-bg/90 px-2 py-1 rounded text-xs font-mono">
            {formatDuration(video.duration_seconds)}
          </div>
        ) : null}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start gap-2 mb-2">
          {video.cuisine && (
            <Badge variant="cuisine" className="text-[10px]">
              {video.cuisine}
            </Badge>
          )}
        </div>

        <h3 className="font-medium text-ice line-clamp-2 mb-1 group-hover:text-signal transition-colors">
          {video.title}
        </h3>

        {chefName && (
          <p className="text-sm text-mid mb-2">
            {chefSlug ? (
              <Link href={`/chef/${chefSlug}`} className="hover:text-ice">
                {chefName}
              </Link>
            ) : (
              chefName
            )}
          </p>
        )}

        <div className="flex items-center gap-3 text-xs text-mid">
          <div className="flex items-center gap-1">
            <Eye className="w-3 h-3" />
            <span>{formatNumber(video.view_count)}</span>
          </div>
          {(video.like_count ?? 0) > 0 && (
            <div className="flex items-center gap-1 text-muted">
              <Heart className="w-3 h-3" />
              <span className="font-mono">{formatNumber(video.like_count ?? 0)}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
