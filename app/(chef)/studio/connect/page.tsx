"use client"

import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle, RefreshCw, ArrowLeft, Loader2, CreditCard } from "lucide-react"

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
      setError(err instanceof Error ? err.message : "Something went wrong")
      setLoading(false)
    }
  }

  // Auto-restart when Stripe sends the user back via the refresh URL
  useEffect(() => {
    if (refresh && !success) {
      handleStart()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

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

  // Auto-retry in progress
  if (refresh && loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-signal animate-spin mx-auto" />
          <p className="text-mid text-sm">Getting your Stripe setup link…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-signal/15 flex items-center justify-center mx-auto">
          <CreditCard className="w-8 h-8 text-signal" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-serif font-bold text-ice">
            {refresh ? "Session expired" : "Connect Stripe"}
          </h1>
          <p className="text-mid text-sm">
            {refresh
              ? "Your Stripe onboarding link expired. Click below to get a fresh one."
              : "Connect your Stripe account to accept payments from subscribers, tips, and sales."}
          </p>
        </div>
        {error && <p className="text-red text-sm">{error}</p>}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={handleStart}
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Loading…" : refresh ? "Restart onboarding" : "Connect Stripe"}
          </button>
          <Link href="/studio" className="inline-flex items-center gap-2 px-5 py-2.5 bg-raised text-mid rounded-lg text-sm font-sans hover:text-ice hover:bg-slate transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Studio
          </Link>
        </div>
      </div>
    </div>
  )
}
