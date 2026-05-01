"use client";

import { useState } from "react";
import { Check, Crown } from "lucide-react";
import Link from "next/link";
import { PaymentModal, type PaymentModalMode } from "@/components/ui/payment-modal";
import { ManageSubscriptionButton } from "@/components/dashboard/manage-subscription-button";

const TIERS = [
  {
    id: "monthly_9" as const,
    name: "Premium",
    price: 9,
    description: "For the curious home cook.",
    features: [
      "Watch all free & premium content",
      "Full recipe library access",
      "Cook-along kit ordering",
      "Cancel anytime",
    ],
    featured: false,
  },
  {
    id: "monthly_13" as const,
    name: "Premium+",
    price: 13,
    description: "For the serious food lover.",
    features: [
      "Everything in Premium",
      "Early access to new chef content",
      "Exclusive subscriber-only recipes",
      "Transformation Challenge entry",
      "Cancel anytime",
    ],
    featured: true,
  },
];

interface ActiveSub {
  price_cents: number;
  current_period_end: string | null;
}

export function SubscribePlans({ activeSub }: { activeSub?: ActiveSub | null }) {
  const [modalMode, setModalMode] = useState<PaymentModalMode | null>(null);

  if (activeSub) {
    const tierName = activeSub.price_cents === 1300 ? "Premium+" : "Premium";
    const renewal = activeSub.current_period_end
      ? new Date(activeSub.current_period_end).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
      : null;

    return (
      <div className="min-h-screen py-20 px-4">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-signal/10 flex items-center justify-center mx-auto">
            <Crown className="w-8 h-8 text-signal" />
          </div>
          <div>
            <p className="text-xs font-mono text-signal uppercase tracking-widest mb-2">Active subscription</p>
            <h1 className="text-4xl font-serif font-bold text-ice mb-2">You&apos;re subscribed</h1>
            <p className="text-mid">
              ChefHub {tierName} — ${(activeSub.price_cents / 100).toFixed(0)}/mo
            </p>
            {renewal && <p className="text-muted text-sm mt-1">Renews {renewal}</p>}
          </div>
          <div className="flex flex-col gap-3 pt-2">
            <ManageSubscriptionButton />
            <Link
              href="/dashboard"
              className="text-sm text-muted hover:text-ice transition-colors"
            >
              Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-20 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <p className="text-xs font-mono text-signal uppercase tracking-widest mb-3">
            ChefHub Premium
          </p>
          <h1 className="text-5xl font-serif font-bold text-ice mb-4">
            Unlock everything.
          </h1>
          <p className="text-mid text-lg max-w-md mx-auto">
            Access every chef, every recipe, and every live stream on ChefHub.
          </p>
        </div>

        {/* Tier cards */}
        <div className="grid sm:grid-cols-2 gap-6 mb-12">
          {TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`relative flex flex-col rounded-2xl border p-8 ${
                tier.featured
                  ? "border-signal/50 bg-signal/5"
                  : "border-raised bg-panel"
              }`}
            >
              {tier.featured && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-signal text-white text-xs font-mono rounded-full">
                  Most popular
                </span>
              )}

              <div className="mb-6">
                <p className="text-xs font-mono text-muted uppercase tracking-wider mb-1">
                  {tier.name}
                </p>
                <div className="flex items-end gap-1 mb-2">
                  <span className="text-4xl font-serif font-bold text-ice">
                    ${tier.price}
                  </span>
                  <span className="text-muted text-sm mb-1">/mo</span>
                </div>
                <p className="text-mid text-sm">{tier.description}</p>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-mid">
                    <Check className="w-4 h-4 text-signal shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>

              <button
                onClick={() =>
                  setModalMode({ type: "platform_subscribe", tier: tier.id })
                }
                className={`w-full py-2.5 rounded-xl text-sm font-sans font-medium transition-colors ${
                  tier.featured
                    ? "bg-signal text-white hover:bg-signal/90"
                    : "bg-raised border border-raised text-ice hover:bg-slate"
                }`}
              >
                Get {tier.name}
              </button>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-muted">
          Billed monthly. Cancel anytime — no questions asked.
          Does not include individual chef channel subscriptions.
        </p>
      </div>

      {modalMode && (
        <PaymentModal
          isOpen
          onClose={() => setModalMode(null)}
          mode={modalMode}
          onSuccess={() => setModalMode(null)}
        />
      )}
    </div>
  );
}
