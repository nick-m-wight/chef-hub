"use client";

import { useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { X, Lock } from "lucide-react";
import { Button } from "./button";

// Singleton — created once outside the component
let _stripePromise: ReturnType<typeof loadStripe> | null = null;
function getStripe() {
  if (!_stripePromise) {
    _stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
  }
  return _stripePromise;
}

// Stripe Elements appearance for the dark theme
const appearance = {
  theme: "night" as const,
  variables: {
    colorPrimary: "#5B8FEF",
    colorBackground: "#111118",
    colorText: "#E8EFFF",
    colorTextSecondary: "#72748A",
    colorDanger: "#FF3355",
    fontFamily: '"Syne", sans-serif',
    borderRadius: "8px",
  },
  rules: {
    ".Input": { border: "1px solid #1C1C28", backgroundColor: "#16161F" },
    ".Label": { color: "#72748A", fontSize: "12px", marginBottom: "4px" },
  },
};

// ─────────────────────────────────────────────
// Public types
// ─────────────────────────────────────────────
export type PaymentModalMode =
  | {
      type: "tip";
      chefId: string;
      chefName: string;
      chefStripeAccountId: string;
    }
  | {
      type: "unlock";
      chefId: string;
      chefName: string;
      chefStripeAccountId: string;
      videoId: string;
      videoTitle: string;
      priceCents: number;
    }
  | {
      type: "channel_subscribe";
      chefId: string;
      chefName: string;
      chefStripeAccountId: string;
      priceCents?: number;
    }
  | {
      type: "platform_subscribe";
      tier: "monthly_9" | "monthly_13";
    }
  | {
      type: "ticket";
      chefId: string;
      chefName: string;
      chefStripeAccountId: string;
      popupId: string;
      eventTitle: string;
      priceCents: number;
    };

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: PaymentModalMode;
  onSuccess?: () => void;
}

type Step = "details" | "payment" | "success" | "error";

// ─────────────────────────────────────────────
// Inner form (must be inside <Elements>)
// ─────────────────────────────────────────────
function PaymentForm({
  amountCents,
  label,
  onSuccess,
  onError,
}: {
  amountCents: number;
  label: string;
  onSuccess: () => void;
  onError: (msg: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);

    const { error: submitError } = await elements.submit();
    if (submitError) {
      onError(submitError.message ?? "Please complete all payment fields.");
      setLoading(false);
      return;
    }

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.href },
      redirect: "if_required",
    });

    setLoading(false);
    if (error) {
      onError(error.message ?? "Payment failed. Please try again.");
    } else {
      onSuccess();
    }
  }

  const formatted = (amountCents / 100).toFixed(2);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={!stripe || loading}
      >
        {loading ? "Processing…" : `Pay $${formatted}`}
      </Button>
    </form>
  );
}

// ─────────────────────────────────────────────
// Main PaymentModal
// ─────────────────────────────────────────────
export function PaymentModal({ isOpen, onClose, mode, onSuccess }: PaymentModalProps) {
  const [step, setStep] = useState<Step>("details");
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [amountCents, setAmountCents] = useState(0);
  const [customAmountInput, setCustomAmountInput] = useState("");
  const [tipMessage, setTipMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Preset amounts for tips
  const TIP_PRESETS = [500, 1000, 2000, 5000];

  // Reset when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep("details");
      setClientSecret(null);
      setError(null);
      setLoading(false);
      setTipMessage("");
      setCustomAmountInput("");

      if (mode.type === "tip") {
        setAmountCents(1000);
      } else if (mode.type !== "platform_subscribe" && "priceCents" in mode && mode.priceCents) {
        setAmountCents(mode.priceCents);
      } else if (mode.type === "channel_subscribe") {
        setAmountCents(mode.priceCents ?? 700);
      } else if (mode.type === "platform_subscribe") {
        setAmountCents(mode.tier === "monthly_9" ? 900 : 1300);
      }
    }
  }, [isOpen, mode]);

  if (!isOpen) return null;

  async function handleContinue() {
    setLoading(true);
    setError(null);

    try {
      let res: Response;

      if (mode.type === "tip") {
        res = await fetch("/api/stripe/create-payment-intent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "tip",
            amount_cents: amountCents,
            chef_id: mode.chefId,
            chef_stripe_account_id: mode.chefStripeAccountId,
            message: tipMessage || undefined,
          }),
        });
      } else if (mode.type === "unlock") {
        res = await fetch("/api/stripe/create-payment-intent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "unlock",
            amount_cents: amountCents,
            chef_id: mode.chefId,
            chef_stripe_account_id: mode.chefStripeAccountId,
            video_id: mode.videoId,
          }),
        });
      } else if (mode.type === "ticket") {
        res = await fetch("/api/stripe/create-payment-intent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "ticket",
            amount_cents: amountCents,
            chef_id: mode.chefId,
            chef_stripe_account_id: mode.chefStripeAccountId,
            popup_id: mode.popupId,
          }),
        });
      } else if (mode.type === "channel_subscribe") {
        res = await fetch("/api/stripe/create-subscription", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "channel",
            chef_id: mode.chefId,
            chef_name: mode.chefName,
            chef_stripe_account_id: mode.chefStripeAccountId,
            price_cents: amountCents,
          }),
        });
      } else {
        // platform_subscribe
        res = await fetch("/api/stripe/create-subscription", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "platform",
            tier: (mode as { type: "platform_subscribe"; tier: string }).tier,
          }),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      if (!data.clientSecret) throw new Error("No client secret returned");

      setClientSecret(data.clientSecret);
      setStep("payment");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStep("error");
    } finally {
      setLoading(false);
    }
  }

  function getTitle() {
    switch (mode.type) {
      case "tip": return `Tip ${mode.chefName}`;
      case "unlock": return "Unlock Content";
      case "channel_subscribe": return `Subscribe to ${mode.chefName}`;
      case "platform_subscribe": return "ChefHub Premium";
      case "ticket": return "Get Tickets";
    }
  }

  function getDetailsContent() {
    if (mode.type === "tip") {
      return (
        <div className="space-y-5">
          <p className="text-mid text-sm">Choose an amount to send to {mode.chefName}.</p>

          <div>
            <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">Amount</p>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {TIP_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => { setAmountCents(preset); setCustomAmountInput(""); }}
                  className={`py-2 rounded-lg text-sm font-sans border transition-colors ${
                    amountCents === preset && !customAmountInput
                      ? "bg-signal/20 border-signal/60 text-signal"
                      : "bg-raised border-raised text-mid hover:border-slate"
                  }`}
                >
                  ${preset / 100}
                </button>
              ))}
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">$</span>
              <input
                type="number"
                min="1"
                max="10000"
                placeholder="Custom amount"
                value={customAmountInput}
                onChange={(e) => {
                  setCustomAmountInput(e.target.value);
                  const val = Math.round(parseFloat(e.target.value) * 100);
                  if (!isNaN(val) && val > 0) setAmountCents(val);
                }}
                className="w-full h-10 pl-7 pr-4 bg-raised border border-raised rounded-lg text-ice placeholder:text-muted text-sm focus:outline-none focus:ring-2 focus:ring-signal"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-mono text-muted uppercase tracking-wider mb-2">
              Message (optional)
            </p>
            <textarea
              rows={2}
              maxLength={280}
              placeholder="Say something nice…"
              value={tipMessage}
              onChange={(e) => setTipMessage(e.target.value)}
              className="w-full px-3 py-2 bg-raised border border-raised rounded-lg text-ice placeholder:text-muted text-sm focus:outline-none focus:ring-2 focus:ring-signal resize-none"
            />
          </div>

          <p className="text-xs text-muted">
            {mode.chefName} receives 88% of your tip.
          </p>
        </div>
      );
    }

    if (mode.type === "unlock") {
      return (
        <div className="space-y-4">
          <div className="bg-raised border border-raised rounded-xl p-4">
            <p className="text-ice font-medium mb-1">{mode.videoTitle}</p>
            <p className="text-mid text-sm">Lifetime access — pay once, watch anytime.</p>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-mid text-sm">One-time unlock</span>
            <span className="text-2xl font-serif text-ice font-bold">
              ${(amountCents / 100).toFixed(2)}
            </span>
          </div>
          <p className="text-xs text-muted">
            {mode.chefName} receives 70% of this purchase.
          </p>
        </div>
      );
    }

    if (mode.type === "channel_subscribe") {
      return (
        <div className="space-y-4">
          <div className="bg-raised border border-raised rounded-xl p-4 space-y-2">
            <p className="text-ice font-medium">{mode.chefName} Channel</p>
            <ul className="space-y-1 text-mid text-sm">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-signal shrink-0" />
                Access all subscriber-only content
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-signal shrink-0" />
                Support this chef directly
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-signal shrink-0" />
                Cancel anytime
              </li>
            </ul>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-mid text-sm">Monthly subscription</span>
            <span className="text-2xl font-serif text-ice font-bold">
              ${(amountCents / 100).toFixed(2)}<span className="text-sm text-muted font-sans">/mo</span>
            </span>
          </div>
          <p className="text-xs text-muted">
            {mode.chefName} receives 70% of each payment.
          </p>
        </div>
      );
    }

    if (mode.type === "platform_subscribe") {
      return (
        <div className="space-y-4">
          <div className="bg-raised border border-raised rounded-xl p-4 space-y-2">
            <p className="text-ice font-medium">ChefHub Premium</p>
            <ul className="space-y-1 text-mid text-sm">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-signal shrink-0" />
                Watch all free and premium content
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-signal shrink-0" />
                Access the full recipe library
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-signal shrink-0" />
                Cancel anytime
              </li>
            </ul>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-mid text-sm">Monthly subscription</span>
            <span className="text-2xl font-serif text-ice font-bold">
              ${(amountCents / 100).toFixed(2)}<span className="text-sm text-muted font-sans">/mo</span>
            </span>
          </div>
        </div>
      );
    }

    if (mode.type === "ticket") {
      return (
        <div className="space-y-4">
          <div className="bg-raised border border-raised rounded-xl p-4">
            <p className="text-ice font-medium mb-1">{mode.eventTitle}</p>
            <p className="text-mid text-sm">1 ticket</p>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-mid text-sm">Ticket price</span>
            <span className="text-2xl font-serif text-ice font-bold">
              ${(amountCents / 100).toFixed(2)}
            </span>
          </div>
        </div>
      );
    }

    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal panel */}
      <div className="relative z-10 w-full max-w-md bg-panel border border-raised rounded-2xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 md:px-6 md:py-5 border-b border-raised">
          <h2 className="text-lg font-serif font-bold text-ice">{getTitle()}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-muted hover:text-ice hover:bg-raised transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-4 py-4 md:px-6 md:py-6 overflow-y-auto flex-1">
          {step === "details" && (
            <div className="space-y-6">
              {getDetailsContent()}
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleContinue}
                disabled={loading || amountCents <= 0}
              >
                {loading ? "Loading…" : "Continue"}
              </Button>
            </div>
          )}

          {step === "payment" && clientSecret && (
            <Elements
              stripe={getStripe()}
              options={{ clientSecret, appearance }}
            >
              <PaymentForm
                amountCents={amountCents}
                label={getTitle()}
                onSuccess={() => {
                  setStep("success");
                  onSuccess?.();
                }}
                onError={(msg) => {
                  setError(msg);
                  setStep("error");
                }}
              />
            </Elements>
          )}

          {step === "success" && (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-green/15 flex items-center justify-center mx-auto">
                <svg className="w-7 h-7 text-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-ice font-medium">Payment successful!</p>
              <p className="text-mid text-sm">
                {mode.type === "tip" && "Your tip has been sent."}
                {mode.type === "unlock" && "This video is now unlocked."}
                {mode.type === "channel_subscribe" && "Your subscription is active."}
                {mode.type === "platform_subscribe" && "Your ChefHub Premium subscription is active."}
                {mode.type === "ticket" && "Your ticket is confirmed."}
              </p>
              {mode.type === "platform_subscribe" ? (
                <a
                  href="/dashboard"
                  className="inline-flex items-center justify-center px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors"
                >
                  Go to dashboard
                </a>
              ) : (
                <Button variant="secondary" onClick={onClose}>Done</Button>
              )}
            </div>
          )}

          {step === "error" && (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-red/15 flex items-center justify-center mx-auto">
                <X className="w-7 h-7 text-red" />
              </div>
              <p className="text-ice font-medium">Something went wrong</p>
              <p className="text-mid text-sm">{error}</p>
              <div className="flex gap-3 justify-center">
                <Button variant="secondary" onClick={() => setStep("details")}>Try Again</Button>
                <Button variant="ghost" onClick={onClose}>Cancel</Button>
              </div>
            </div>
          )}
        </div>

        {/* Footer — security note */}
        {(step === "details" || step === "payment") && (
          <div className="px-4 pb-4 flex items-center justify-center gap-2 text-xs text-muted">
            <Lock className="w-3 h-3" />
            <span>Secured by Stripe. We never see your card details.</span>
          </div>
        )}
      </div>
    </div>
  );
}
