"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PaymentModal, type PaymentModalMode } from "@/components/ui/payment-modal";

interface WatchActionsProps {
  chefId: string;
  chefName: string;
  chefStripeAccountId: string | null;
}

export function WatchActions({ chefId, chefName, chefStripeAccountId }: WatchActionsProps) {
  const [modalMode, setModalMode] = useState<PaymentModalMode | null>(null);

  if (!chefStripeAccountId) return null;

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() =>
          setModalMode({
            type: "tip",
            chefId,
            chefName,
            chefStripeAccountId,
          })
        }
      >
        <Heart className="w-4 h-4 mr-1.5" />
        Tip {chefName}
      </Button>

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
