"use client";

import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PaymentModal, type PaymentModalMode } from "@/components/ui/payment-modal";
import { followChef, unfollowChef } from "@/lib/actions/viewer";

interface ChefProfileActionsProps {
  chefId: string;
  chefName: string;
  chefStripeAccountId: string | null;
  isFollowing?: boolean;
  channelPriceCents?: number;
}

export function ChefProfileActions({
  chefId,
  chefName,
  chefStripeAccountId,
  isFollowing: initialIsFollowing = false,
  channelPriceCents = 700,
}: ChefProfileActionsProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isPending, startTransition] = useTransition();
  const [modalMode, setModalMode] = useState<PaymentModalMode | null>(null);

  function handleFollowToggle() {
    startTransition(async () => {
      if (isFollowing) {
        const result = await unfollowChef(chefId);
        if (result.success) setIsFollowing(false);
      } else {
        const result = await followChef(chefId);
        if (result.success) setIsFollowing(true);
      }
    });
  }

  const hasStripe = !!chefStripeAccountId;

  return (
    <>
      <div className="flex gap-3 flex-wrap">
        <Button
          variant={isFollowing ? "secondary" : "primary"}
          onClick={handleFollowToggle}
          disabled={isPending}
        >
          <Heart className={`w-4 h-4 mr-2 ${isFollowing ? "fill-current" : ""}`} />
          {isFollowing ? "Following" : "Follow"}
        </Button>

        {hasStripe && (
          <Button
            variant="secondary"
            onClick={() =>
              setModalMode({
                type: "channel_subscribe",
                chefId,
                chefName,
                chefStripeAccountId: chefStripeAccountId!,
                priceCents: channelPriceCents,
              })
            }
          >
            Subscribe — ${(channelPriceCents / 100).toFixed(0)}/mo
          </Button>
        )}

        {hasStripe && (
          <Button
            variant="ghost"
            onClick={() =>
              setModalMode({
                type: "tip",
                chefId,
                chefName,
                chefStripeAccountId: chefStripeAccountId!,
              })
            }
          >
            Tip
          </Button>
        )}
      </div>

      {modalMode && (
        <PaymentModal
          isOpen
          onClose={() => setModalMode(null)}
          mode={modalMode}
        />
      )}
    </>
  );
}
