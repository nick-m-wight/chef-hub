"use client"

import { useState } from 'react'
import { X, ShoppingBag, Minus, Plus, Lock } from 'lucide-react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
let _stripePromise: ReturnType<typeof loadStripe> | null = null
function getStripe() {
  if (!_stripePromise) {
    _stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
  }
  return _stripePromise
}

const appearance = {
  theme: 'night' as const,
  variables: {
    colorPrimary: '#5B8FEF',
    colorBackground: '#111118',
    colorText: '#E8EFFF',
    colorTextSecondary: '#72748A',
    colorDanger: '#FF3355',
    fontFamily: '"Syne", sans-serif',
    borderRadius: '8px',
  },
  rules: {
    '.Input': { border: '1px solid #1C1C28', backgroundColor: '#16161F' },
    '.Label': { color: '#72748A', fontSize: '12px', marginBottom: '4px' },
  },
}

export interface CartItem {
  id: string
  title: string
  price_cents: number
  image_url?: string | null
  qty: number
  chef: { id: string; display_name: string | null; slug: string } | null
}

interface CartDrawerProps {
  isOpen: boolean
  onClose: () => void
  items: CartItem[]
  onUpdateQty: (id: string, qty: number) => void
  onClear: () => void
}

function CheckoutForm({
  totalCents,
  onSuccess,
  onError,
}: {
  totalCents: number
  onSuccess: () => void
  onError: (msg: string) => void
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!stripe || !elements) return
    setLoading(true)

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.href },
      redirect: 'if_required',
    })

    setLoading(false)
    if (error) {
      onError(error.message ?? 'Payment failed. Please try again.')
    } else {
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      <button
        type="submit"
        disabled={!stripe || loading}
        className="w-full py-3 bg-signal text-white rounded-lg font-sans text-sm font-medium hover:bg-signal/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Processing…' : `Pay $${(totalCents / 100).toFixed(2)}`}
      </button>
    </form>
  )
}

export function CartDrawer({ isOpen, onClose, items, onUpdateQty, onClear }: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'payment' | 'success' | 'error'>('cart')
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const totalCents = items.reduce((sum, i) => sum + i.price_cents * i.qty, 0)

  // All POD items must be from one chef for a single Connect payout
  const chefs = Array.from(new Set(items.map(i => i.chef?.id).filter(Boolean)))
  const multiChef = chefs.length > 1

  // Get chef stripe info from first item (single-chef cart)
  const cartChef = items[0]?.chef ?? null

  async function handleCheckout() {
    if (!cartChef || multiChef) return
    setLoading(true)
    setError(null)

    try {
      // We need the chef's stripe_account_id — it's not on the ProductCardItem.
      // Fetch it server-side via a lightweight endpoint.
      const res = await fetch('/api/stripe/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'merch',
          amount_cents: totalCents,
          chef_id: cartChef.id,
          chef_stripe_account_id: await getChefStripeAccount(cartChef.id),
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Checkout failed')
      if (!data.clientSecret) throw new Error('No client secret')

      setClientSecret(data.clientSecret)
      setStep('payment')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setStep('error')
    } finally {
      setLoading(false)
    }
  }

  function handleSuccess() {
    setStep('success')
    onClear()
  }

  function reset() {
    setStep('cart')
    setClientSecret(null)
    setError(null)
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-sm bg-deep border-l border-raised flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-raised">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-mid" />
            <span className="font-sans font-medium text-ice">
              Cart {items.length > 0 && <span className="text-mid">({items.length})</span>}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-muted hover:text-ice hover:bg-raised transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 py-20 text-center px-6">
                  <ShoppingBag className="w-10 h-10 text-muted" />
                  <p className="text-mid text-sm">Your cart is empty</p>
                  <p className="text-muted text-xs">Add chef merch products to get started</p>
                </div>
              ) : (
                <div className="p-4 space-y-3">
                  {multiChef && (
                    <div className="p-3 rounded-lg bg-amber/10 border border-amber/30 text-amber text-xs">
                      Cart contains items from multiple chefs. Please keep items from one chef at a time for checkout.
                    </div>
                  )}
                  {items.map(item => (
                    <div key={item.id} className="flex gap-3 p-3 bg-panel border border-raised rounded-xl">
                      <div className="w-14 h-14 rounded-lg bg-raised overflow-hidden shrink-0">
                        {item.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ShoppingBag className="w-5 h-5 text-muted" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-ice font-medium truncate">{item.title}</p>
                        {item.chef?.display_name && (
                          <p className="text-xs text-mid">{item.chef.display_name}</p>
                        )}
                        <p className="text-xs font-mono text-sky mt-0.5">
                          ${(item.price_cents / 100).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <p className="text-sm font-serif text-ice">
                          ${((item.price_cents * item.qty) / 100).toFixed(2)}
                        </p>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => onUpdateQty(item.id, item.qty - 1)}
                            className="w-6 h-6 flex items-center justify-center rounded bg-raised text-mid hover:text-ice transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center text-xs text-ice">{item.qty}</span>
                          <button
                            onClick={() => onUpdateQty(item.id, item.qty + 1)}
                            className="w-6 h-6 flex items-center justify-center rounded bg-raised text-mid hover:text-ice transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {step === 'payment' && clientSecret && (
            <div className="p-5 space-y-4">
              <p className="text-sm text-mid">Complete your purchase</p>
              <Elements stripe={getStripe()} options={{ clientSecret, appearance }}>
                <CheckoutForm
                  totalCents={totalCents}
                  onSuccess={handleSuccess}
                  onError={(msg) => { setError(msg); setStep('error') }}
                />
              </Elements>
            </div>
          )}

          {step === 'success' && (
            <div className="flex flex-col items-center justify-center h-full gap-4 py-20 px-6 text-center">
              <div className="w-14 h-14 rounded-full bg-green/15 flex items-center justify-center">
                <svg className="w-7 h-7 text-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-ice font-medium">Order confirmed!</p>
              <p className="text-mid text-sm">Your items will ship via Printful.</p>
              <button onClick={() => { reset(); onClose() }} className="mt-2 px-4 py-2 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors">
                Continue shopping
              </button>
            </div>
          )}

          {step === 'error' && (
            <div className="flex flex-col items-center justify-center h-full gap-4 py-20 px-6 text-center">
              <div className="w-14 h-14 rounded-full bg-red/15 flex items-center justify-center">
                <X className="w-7 h-7 text-red" />
              </div>
              <p className="text-ice font-medium">Something went wrong</p>
              <p className="text-mid text-sm">{error}</p>
              <button onClick={reset} className="mt-2 px-4 py-2 bg-raised text-ice rounded-lg text-sm font-sans hover:bg-slate transition-colors">
                Try again
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        {step === 'cart' && items.length > 0 && !multiChef && (
          <div className="border-t border-raised p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-mid text-sm">Total</span>
              <span className="text-xl font-serif text-ice font-bold">
                ${(totalCents / 100).toFixed(2)}
              </span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={loading}
              className="w-full py-3 bg-signal text-white rounded-lg font-sans text-sm font-medium hover:bg-signal/90 transition-colors disabled:opacity-50"
            >
              {loading ? 'Loading…' : 'Checkout'}
            </button>
            <div className="flex items-center justify-center gap-1.5 text-xs text-muted">
              <Lock className="w-3 h-3" />
              <span>Chef products ship via Printful · Partner links open externally</span>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

// Fetch the chef's Stripe account ID from the server
async function getChefStripeAccount(chefId: string): Promise<string> {
  const res = await fetch(`/api/chef/${chefId}/stripe-account`)
  if (!res.ok) throw new Error('Could not load chef payment info')
  const { stripe_account_id } = await res.json()
  if (!stripe_account_id) throw new Error('Chef has not connected Stripe yet')
  return stripe_account_id
}
