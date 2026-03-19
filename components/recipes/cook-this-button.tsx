"use client";

import { useState } from "react";
import { ShoppingCart, X, Loader2, ExternalLink } from "lucide-react";

interface CookThisButtonProps {
  recipeId: string;
  servings: number | null;
}

const PROVIDERS = [
  { id: "instacart" as const, name: "Instacart", logo: "🟢", desc: "Same-day grocery delivery" },
  { id: "doordash" as const, name: "DoorDash", logo: "🔴", desc: "Delivery in under an hour" },
];

export function CookThisButton({ recipeId, servings }: CookThisButtonProps) {
  const [open, setOpen] = useState(false);
  const [multiplier, setMultiplier] = useState(1);
  const [loading, setLoading] = useState<"instacart" | "doordash" | null>(null);

  const baseServings = servings ?? 2;
  const currentServings = Math.round(baseServings * multiplier);

  async function handleOrder(provider: "instacart" | "doordash") {
    setLoading(provider);
    try {
      const res = await fetch(`/api/recipes/${recipeId}/cook-this`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, servings_multiplier: multiplier }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      window.open(data.redirectUrl, "_blank", "noopener,noreferrer");
      setOpen(false);
    } catch {
      // silently fail — link generation is best-effort
    } finally {
      setLoading(null);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-5 py-2.5 bg-green text-bg rounded-xl text-sm font-sans font-medium hover:bg-green/90 transition-colors"
      >
        <ShoppingCart className="w-4 h-4" />
        Cook This
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative z-10 w-full max-w-sm bg-panel border border-raised rounded-2xl shadow-2xl">
            <div className="flex items-center justify-between px-6 py-5 border-b border-raised">
              <h2 className="text-lg font-serif font-bold text-ice">Get ingredients</h2>
              <button onClick={() => setOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-muted hover:text-ice hover:bg-raised transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 py-6 space-y-5">
              {/* Servings adjuster */}
              <div>
                <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">Servings</p>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setMultiplier(m => Math.max(0.5, m - 0.5))}
                    className="w-8 h-8 rounded-lg bg-raised border border-raised text-ice hover:bg-slate transition-colors flex items-center justify-center text-lg"
                  >−</button>
                  <span className="text-ice font-serif text-2xl font-bold w-12 text-center">{currentServings}</span>
                  <button
                    onClick={() => setMultiplier(m => Math.min(10, m + 0.5))}
                    className="w-8 h-8 rounded-lg bg-raised border border-raised text-ice hover:bg-slate transition-colors flex items-center justify-center text-lg"
                  >+</button>
                  <span className="text-muted text-sm">servings</span>
                </div>
              </div>

              {/* Provider selection */}
              <div>
                <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">Choose delivery</p>
                <div className="space-y-2">
                  {PROVIDERS.map(({ id, name, logo, desc }) => (
                    <button
                      key={id}
                      onClick={() => handleOrder(id)}
                      disabled={!!loading}
                      className="w-full flex items-center gap-3 p-4 bg-raised border border-raised rounded-xl hover:border-slate transition-colors disabled:opacity-50"
                    >
                      <span className="text-2xl">{logo}</span>
                      <div className="flex-1 text-left">
                        <p className="text-ice font-medium text-sm">{name}</p>
                        <p className="text-muted text-xs">{desc}</p>
                      </div>
                      {loading === id ? (
                        <Loader2 className="w-4 h-4 text-muted animate-spin" />
                      ) : (
                        <ExternalLink className="w-4 h-4 text-muted" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-center text-xs text-muted">
                You'll be taken to the provider's site with ingredients pre-filled.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
