"use client";

import { useState } from "react";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function BookingActions({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState<"confirm" | "decline" | null>(null);
  const [done, setDone] = useState(false);

  if (done) return null;

  async function act(action: "confirm" | "decline") {
    setLoading(action);
    const endpoint =
      action === "confirm"
        ? `/api/bookings/${bookingId}/confirm`
        : `/api/bookings/${bookingId}/decline`;
    await fetch(endpoint, { method: "POST" });
    setLoading(null);
    setDone(true);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => act("decline")}
        disabled={!!loading}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-raised text-muted hover:text-red hover:border-red/40 text-sm transition-colors disabled:opacity-40"
      >
        {loading === "decline" ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <XCircle className="w-3.5 h-3.5" />
        )}
        Decline
      </button>
      <button
        onClick={() => act("confirm")}
        disabled={!!loading}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green/15 border border-green/30 text-green hover:bg-green/25 text-sm transition-colors disabled:opacity-40"
      >
        {loading === "confirm" ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <CheckCircle className="w-3.5 h-3.5" />
        )}
        Confirm
      </button>
    </div>
  );
}
