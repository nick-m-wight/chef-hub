"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import Link from "next/link";
import { PaymentModal, type PaymentModalMode } from "@/components/ui/payment-modal";

interface WatchActionsProps {
  chefId: string;
  chefName: string;
  chefStripeAccountId: string | null;
  isOwner: boolean;
  isLoggedIn: boolean;
}

export function WatchActions({
  chefId,
  chefName,
  chefStripeAccountId,
  isOwner,
  isLoggedIn,
}: WatchActionsProps) {
  const [modalMode, setModalMode] = useState<PaymentModalMode | null>(null);

  // Don't show tip option to the chef on their own video
  if (isOwner) return null;

  // Logged-out viewer — prompt sign in
  if (!isLoggedIn) {
    return (
      <Link
        href="/sign-in"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-raised text-mid hover:text-ice hover:border-slate transition-colors text-sm font-sans"
      >
        <Heart className="w-3.5 h-3.5" />
        Sign in to tip
      </Link>
    );
  }

  // Logged-in viewer but chef hasn't connected Stripe
  if (!chefStripeAccountId) return null;

  return (
    <>
      <button
        onClick={() =>
          setModalMode({
            type: "tip",
            chefId,
            chefName,
            chefStripeAccountId,
          })
        }
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-raised text-mid hover:text-ice hover:border-slate transition-colors text-sm font-sans"
      >
        <Heart className="w-3.5 h-3.5" />
        Tip {chefName}
      </button>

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
