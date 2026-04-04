"use client";

import { useState } from "react";
import { updateFeedbackStatus } from "./actions";

const STATUS_COLOR: Record<string, string> = {
  open: "text-amber",
  resolved: "text-green",
};

export function FeedbackStatusButtons({ id, currentStatus }: { id: string; currentStatus: string }) {
  const [pending, setPending] = useState<string | null>(null);

  const options = (["open", "resolved"] as const).filter((s) => s !== currentStatus);

  async function handleClick(status: "open" | "resolved") {
    setPending(status);
    try {
      await updateFeedbackStatus(id, status);
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="flex gap-2 mt-2 justify-end">
      {options.map((s) => (
        <button
          key={s}
          onClick={() => handleClick(s)}
          disabled={pending !== null}
          className={`text-xs font-mono px-2 py-1 rounded border transition-colors capitalize disabled:opacity-40 ${
            STATUS_COLOR[s] ?? "text-mid"
          } border-muted hover:border-signal`}
        >
          {pending === s ? "…" : `→ ${s}`}
        </button>
      ))}
    </div>
  );
}
