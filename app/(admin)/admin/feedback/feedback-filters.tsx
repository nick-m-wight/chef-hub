"use client";

import { useRouter, useSearchParams } from "next/navigation";

const TYPE_FILTERS = [
  { label: "Bugs", value: "bug" },
  { label: "Features", value: "feature" },
  { label: "Praise", value: "praise" },
] as const;

const STATUS_FILTERS = [
  { label: "Open", value: "open" },
  { label: "Resolved", value: "resolved" },
] as const;

export function FeedbackFilters({
  activeType,
  activeStatus,
}: {
  activeType?: string;
  activeStatus?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function toggle(key: "type" | "status", value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (params.get(key) === value) {
      params.delete(key); // clicking active filter clears it
    } else {
      params.set(key, value);
    }
    router.push(`/admin/feedback${params.size > 0 ? `?${params}` : ""}`);
  }

  function clearAll() {
    router.push("/admin/feedback");
  }

  const hasFilter = !!(activeType || activeStatus);

  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">
      <button
        onClick={clearAll}
        className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-colors ${
          !hasFilter
            ? "bg-signal border-signal text-white"
            : "border-muted text-mid hover:border-signal hover:text-ice"
        }`}
      >
        All
      </button>

      <span className="w-px h-4 bg-muted" />

      {TYPE_FILTERS.map(({ label, value }) => (
        <button
          key={value}
          onClick={() => toggle("type", value)}
          className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-colors ${
            activeType === value
              ? "bg-signal border-signal text-white"
              : "border-muted text-mid hover:border-signal hover:text-ice"
          }`}
        >
          {label}
        </button>
      ))}

      <span className="w-px h-4 bg-muted" />

      {STATUS_FILTERS.map(({ label, value }) => (
        <button
          key={value}
          onClick={() => toggle("status", value)}
          className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-colors ${
            activeStatus === value
              ? "bg-signal border-signal text-white"
              : "border-muted text-mid hover:border-signal hover:text-ice"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
