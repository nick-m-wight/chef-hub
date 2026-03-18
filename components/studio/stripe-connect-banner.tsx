"use client"

import { useState } from "react"
import { Banknote, ExternalLink, Loader2 } from "lucide-react"

interface StripeConnectBannerProps {
  className?: string
}

export function StripeConnectBanner({ className = "" }: StripeConnectBannerProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleConnect() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/stripe/create-connect-account", { method: "POST" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Failed to start onboarding")
      window.location.href = data.url
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
      setLoading(false)
    }
  }

  return (
    <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-amber/5 border border-amber/25 ${className}`}>
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber/15 flex items-center justify-center shrink-0">
          <Banknote className="w-4.5 h-4.5 text-amber" />
        </div>
        <div>
          <p className="text-ice font-medium text-sm">Connect Stripe to receive payouts</p>
          <p className="text-muted text-xs mt-0.5">
            Set up your Stripe Express account to earn from merch sales, tips, bookings, and subscriptions.
          </p>
          {error && <p className="text-red text-xs mt-1">{error}</p>}
        </div>
      </div>
      <button
        onClick={handleConnect}
        disabled={loading}
        className="shrink-0 inline-flex items-center gap-2 px-4 py-2 bg-amber/15 border border-amber/30 text-amber rounded-lg text-sm font-sans hover:bg-amber/25 transition-colors disabled:opacity-50 whitespace-nowrap"
      >
        {loading
          ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Connecting…</>
          : <><ExternalLink className="w-3.5 h-3.5" /> Connect Stripe</>
        }
      </button>
    </div>
  )
}
