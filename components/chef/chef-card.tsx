import Link from "next/link";
import { Avatar, Badge, LiveIndicator } from "@/components/ui";
import { formatNumber } from "@/lib/utils/slug";
import { Star, Users } from "lucide-react";
import type { Database } from "@/types/database";

type Chef = Database["public"]["Tables"]["chefs"]["Row"] & {
  profile: Database["public"]["Tables"]["profiles"]["Row"];
};

interface ChefCardProps {
  chef: Chef;
  isLive?: boolean;
}

export function ChefCard({ chef, isLive = false }: ChefCardProps) {
  return (
    <Link
      href={`/chef/${chef.slug}`}
      className="group block bg-panel rounded-lg overflow-hidden border border-raised hover:border-signal hover:scale-[1.02] transition-all"
    >
      <div className="p-6">
        <div className="flex items-start gap-4">
          <div className="relative">
            <Avatar
              src={chef.profile.avatar_url}
              alt={chef.profile.display_name || chef.profile.username}
              size="lg"
            />
            {isLive && (
              <div className="absolute -top-1 -right-1">
                <LiveIndicator />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-serif text-xl font-semibold text-ice mb-1 group-hover:text-signal transition-colors truncate">
              {chef.profile.display_name || chef.profile.username}
            </h3>

            {chef.tagline && (
              <p className="text-sm text-mid italic mb-2 line-clamp-1">
                {chef.tagline}
              </p>
            )}

            {chef.cuisines && chef.cuisines.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {chef.cuisines.slice(0, 3).map((cuisine) => (
                  <Badge key={cuisine} variant="cuisine" className="text-[10px]">
                    {cuisine}
                  </Badge>
                ))}
              </div>
            )}

            <div className="flex items-center gap-4 text-xs text-mid">
              {chef.rating && (
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber text-amber" />
                  <span>{chef.rating.toFixed(1)}</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                <span>{formatNumber(chef.follower_count)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
