"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock, Play } from "lucide-react";
import { MuxVideoPlayer } from "./mux-player";
import { PaymentModal, type PaymentModalMode } from "@/components/ui/payment-modal";
import { Button } from "@/components/ui/button";

interface VideoPlayerAreaProps {
  playbackId: string | null;
  isLive?: boolean;
  title: string;
  hasAccess: boolean;
  tier: string | null;
  // Payment context (needed when hasAccess is false)
  chefId?: string;
  chefName?: string;
  chefStripeAccountId?: string | null;
  videoId?: string;
  priceCents?: number | null;
}

export function VideoPlayerArea({
  playbackId,
  isLive,
  title,
  hasAccess,
  tier,
  chefId,
  chefName,
  chefStripeAccountId,
  videoId,
  priceCents,
}: VideoPlayerAreaProps) {
  const router = useRouter();
  const [modalMode, setModalMode] = useState<PaymentModalMode | null>(null);

  useEffect(() => {
    if (!hasAccess || !playbackId || !videoId) return;
    fetch(`/api/videos/${videoId}/view`, { method: "POST" }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When the recording is processing (no playbackId yet), poll every 10s.
  // Each tick first calls the sync endpoint which queries Mux directly and
  // updates the DB — so the page resolves even if the webhook never fires.
  useEffect(() => {
    if (!hasAccess || playbackId) return;
    const tick = async () => {
      if (videoId) {
        await fetch(`/api/videos/${videoId}/sync`, { method: 'POST' }).catch(() => {});
      }
      router.refresh();
    };
    const timer = setInterval(tick, 10_000);
    return () => clearInterval(timer);
  }, [hasAccess, playbackId, router, videoId]);

  // Accessible + has playback ID
  if (hasAccess && playbackId) {
    return (
      <div className="aspect-video rounded-xl overflow-hidden bg-black">
        <MuxVideoPlayer playbackId={playbackId} isLive={isLive} title={title} autoPlay={!!isLive} />
      </div>
    );
  }

  // Processing (live stream not yet active or asset still transcoding)
  if (hasAccess && !playbackId) {
    return (
      <div className="aspect-video rounded-xl bg-raised border border-muted flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-full border-2 border-signal border-t-transparent animate-spin mx-auto" />
          <p className="text-mid text-sm">
            {isLive ? "Waiting for stream…" : "Video is processing…"}
          </p>
        </div>
      </div>
    );
  }

  // Locked — show blurred thumbnail + unlock CTA
  const canUnlock =
    !!chefId && !!chefName && !!chefStripeAccountId && !!videoId && !!priceCents;

  const canSubscribe =
    !!chefId && !!chefName && !!chefStripeAccountId;

  return (
    <>
      <div className="aspect-video rounded-xl bg-deep border border-raised flex items-center justify-center relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 bg-gradient-to-b from-deep to-bg" />

        <div className="relative z-10 text-center space-y-5 px-6">
          <div className="w-14 h-14 rounded-full bg-raised border border-raised flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-muted" />
          </div>

          <div>
            <p className="text-ice font-medium mb-1">
              {tier === "reserved" ? "Reserved content" : "Subscriber content"}
            </p>
            <p className="text-mid text-sm max-w-xs mx-auto">
              {tier === "reserved"
                ? "Purchase one-time access to watch this video."
                : "Subscribe to this chef's channel to unlock this and all their subscriber content."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {canSubscribe && (
              <Button
                variant="primary"
                onClick={() =>
                  setModalMode({
                    type: "channel_subscribe",
                    chefId: chefId!,
                    chefName: chefName!,
                    chefStripeAccountId: chefStripeAccountId!,
                  })
                }
              >
                Subscribe — $7/mo
              </Button>
            )}
            {canUnlock && tier === "reserved" && (
              <Button
                variant="secondary"
                onClick={() =>
                  setModalMode({
                    type: "unlock",
                    chefId: chefId!,
                    chefName: chefName!,
                    chefStripeAccountId: chefStripeAccountId!,
                    videoId: videoId!,
                    videoTitle: title,
                    priceCents: priceCents!,
                  })
                }
              >
                <Play className="w-4 h-4 mr-2" />
                Unlock ${(priceCents! / 100).toFixed(2)}
              </Button>
            )}
          </div>
        </div>
      </div>

      {modalMode && (
        <PaymentModal
          isOpen
          onClose={() => setModalMode(null)}
          mode={modalMode}
          onSuccess={() => {
            setModalMode(null);
            // Reload the page so the server re-checks access
            window.location.reload();
          }}
        />
      )}
    </>
  );
}
