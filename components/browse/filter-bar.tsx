"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Button } from "@/components/ui";
import { CUISINES } from "@/lib/constants/cuisines";

export function FilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const tab = searchParams.get("tab") || "all";
  const cuisine = searchParams.get("cuisine") || "";
  const sort = searchParams.get("sort") || "trending";

  const updateSearchParams = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  const tabs = [
    { value: "all", label: "All" },
    { value: "live", label: "Live Now" },
    { value: "chefs", label: "Chefs" },
    { value: "videos", label: "Videos" },
  ];

  const sortOptions = [
    { value: "trending", label: "Trending" },
    { value: "followers", label: "Most Followers" },
    { value: "newest", label: "Newest" },
  ];

  return (
    <div className="sticky top-16 z-30 bg-bg/90 backdrop-blur-sm border-b border-raised">
      <div className="container mx-auto px-4 py-4">
        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {tabs.map((t) => (
            <Button
              key={t.value}
              variant={tab === t.value ? "primary" : "ghost"}
              size="sm"
              onClick={() => updateSearchParams("tab", t.value)}
            >
              {t.label}
            </Button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4">
          {/* Cuisine Filter */}
          <select
            value={cuisine}
            onChange={(e) => updateSearchParams("cuisine", e.target.value)}
            className="h-9 px-3 rounded-lg bg-panel border border-muted text-ice text-sm focus:outline-none focus:ring-2 focus:ring-signal"
          >
            <option value="">All Cuisines</option>
            {CUISINES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => updateSearchParams("sort", e.target.value)}
            className="h-9 px-3 rounded-lg bg-panel border border-muted text-ice text-sm focus:outline-none focus:ring-2 focus:ring-signal"
          >
            {sortOptions.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          {/* Search Input (UI only) */}
          <input
            type="text"
            placeholder="Search..."
            disabled
            className="h-9 px-3 rounded-lg bg-panel border border-muted text-ice placeholder:text-muted text-sm focus:outline-none focus:ring-2 focus:ring-signal flex-1 max-w-xs"
          />
        </div>
      </div>
    </div>
  );
}
