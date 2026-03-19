"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { BookingRequestModal } from "./booking-request-modal";

interface BookButtonProps {
  chefId: string;
  chefName: string;
  baseRateCents: number | null;
}

export function BookButton({ chefId, chefName, baseRateCents }: BookButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2 bg-green/10 border border-green/25 text-green rounded-full text-sm font-sans hover:bg-green/20 transition-colors"
      >
        <CalendarDays className="w-3.5 h-3.5" />
        {baseRateCents && baseRateCents > 0
          ? `Book · $${(baseRateCents / 100).toFixed(0)}/hr`
          : "Book"}
      </button>

      <BookingRequestModal
        chefId={chefId}
        chefName={chefName}
        baseRateCents={baseRateCents ?? 0}
        isOpen={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
