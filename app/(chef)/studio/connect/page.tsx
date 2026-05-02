"use client"

import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle, ArrowLeft, Loader2, ShieldCheck, Clock, CreditCard, ArrowRight } from "lucide-react"

export default function StudioConnectPage() {
  const params = useSearchParams()
  const success = params.get("success") === "1"
  const refresh = params.get("refresh") === "1"
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleStart() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/stripe/create-connect-account", { method: "POST" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Failed")
      window.location.href = data.url
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong"
      setError(msg === "connect_not_enabled" ? "connect_not_enabled" : msg)
      setLoading(false)
    }
  }

  // Auto-start only when Stripe sends back an expired-link refresh
  useEffect(() => {
    if (refresh && !success) {
      handleStart()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Success ──────────────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-green/15 flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-green" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-serif font-bold text-ice">Stripe connected</h1>
            <p className="text-mid text-sm">
              Your account is set up. Stripe will verify your details and enable payouts — usually within a few minutes.
            </p>
          </div>
          <Link href="/studio" className="inline-flex items-center gap-2 px-5 py-2.5 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors">
            Back to Studio
          </Link>
        </div>
      </div>
    )
  }

  // ── Loading / redirecting ─────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-signal animate-spin mx-auto" />
          <p className="text-mid text-sm">Taking you to Stripe…</p>
        </div>
      </div>
    )
  }

  // ── Explainer + error ─────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-serif font-bold text-ice">Connect your Stripe account</h1>
          <p className="text-mid text-sm">
            ChefHub uses Stripe to send you your earnings. Setup takes about 5 minutes.
          </p>
        </div>

        <div className="bg-panel border border-raised rounded-xl divide-y divide-raised">
          <div className="flex items-start gap-3 p-4">
            <CreditCard className="w-4 h-4 text-signal shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-ice">What you'll need</p>
              <p className="text-xs text-mid mt-0.5">Email, phone number, SSN or EIN, and a bank account for deposits.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4">
            <ShieldCheck className="w-4 h-4 text-green shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-ice">Handled securely by Stripe</p>
              <p className="text-xs text-mid mt-0.5">Your banking details go directly to Stripe — ChefHub never sees them.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4">
            <Clock className="w-4 h-4 text-sky shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-ice">Payouts once verified</p>
              <p className="text-xs text-mid mt-0.5">Stripe verifies your info (usually within minutes) before your first payout.</p>
            </div>
          </div>
        </div>

        {error && (
          error === "connect_not_enabled" ? (
            <div className="p-4 bg-amber/10 border border-amber/30 rounded-xl text-sm space-y-1">
              <p className="font-medium text-amber">Stripe Connect not enabled</p>
              <p className="text-mid">
                The platform needs Connect activated first.{" "}
                <a
                  href="https://dashboard.stripe.com/connect"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-signal underline hover:text-sky"
                >
                  Enable it in your Stripe dashboard
                </a>
                , then try again.
              </p>
            </div>
          ) : (
            <p className="text-red text-sm text-center">{error}</p>
          )
        )}

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={handleStart}
            disabled={loading}
            className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-signal text-white rounded-lg text-sm font-sans font-medium hover:bg-signal/90 transition-colors disabled:opacity-50"
          >
            Continue to Stripe
            <ArrowRight className="w-4 h-4" />
          </button>
          <Link href="/studio" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-raised text-mid rounded-lg text-sm font-sans hover:text-ice hover:bg-slate transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
        </div>
      </div>
    </div>
  )
}
