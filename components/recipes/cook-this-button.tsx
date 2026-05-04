"use client";

import { useState } from "react";
import { ShoppingCart, X, Loader2, ExternalLink, Copy, Check, ChevronLeft } from "lucide-react";

interface CookThisButtonProps {
  recipeId: string;
  servings: number | null;
}

type Provider = "instacart" | "doordash";
type Step = "order" | "list";

interface ShoppingItem {
  qty: string;
  unit: string;
  name: string;
}

const PROVIDERS = [
  { id: "instacart" as Provider, name: "Instacart", logo: "🟢", desc: "Same-day grocery delivery" },
  { id: "doordash" as Provider, name: "DoorDash", logo: "🔴", desc: "Delivery in under an hour" },
];

const UNIT_ABBR: Record<string, string> = {
  tablespoon: "tbsp", tablespoons: "tbsp",
  teaspoon: "tsp",   teaspoons: "tsp",
  ounce: "oz",       ounces: "oz",
  pound: "lb",       pounds: "lb",
  gram: "g",         grams: "g",
  kilogram: "kg",    kilograms: "kg",
  milliliter: "ml",  milliliters: "ml",
  liter: "L",        liters: "L",
  cup: "cup",        cups: "cup",
  clove: "clove",    cloves: "clove",
  piece: "pc",       pieces: "pc",
  slice: "slice",    slices: "slice",
};

function abbr(unit: string): string {
  return UNIT_ABBR[unit.toLowerCase()] ?? unit;
}

const SKIP_UNITS = new Set(["to taste", "as needed", "to-taste", "as-needed"]);

function buildSearchUrl(provider: Provider, title: string): string {
  if (provider === "instacart") {
    return `https://www.instacart.com/store/s?k=${encodeURIComponent(title)}`;
  }
  return `https://www.doordash.com/grocery/?q=${encodeURIComponent(title)}`;
}

export function CookThisButton({ recipeId, servings }: CookThisButtonProps) {
  const [open, setOpen] = useState(false);
  const [multiplier, setMultiplier] = useState(1);
  const [loading, setLoading] = useState<Provider | null>(null);
  const [step, setStep] = useState<Step>("order");
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [recipeTitle, setRecipeTitle] = useState("");
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const [copied, setCopied] = useState(false);

  const baseServings = servings ?? 2;
  const currentServings = Math.round(baseServings * multiplier);

  function handleClose() {
    setOpen(false);
    setStep("order");
    setShoppingList([]);
    setSelectedProvider(null);
    setCopied(false);
  }

  async function handleOrder(provider: Provider) {
    setLoading(provider);
    try {
      const res = await fetch(`/api/recipes/${recipeId}/cook-this`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, servings_multiplier: multiplier }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setShoppingList(data.ingredients ?? []);
      setRecipeTitle(data.title ?? "");
      setSelectedProvider(provider);
      setStep("list");
    } catch {
      // silently fail
    } finally {
      setLoading(null);
    }
  }

  function copyList() {
    const text = shoppingList
      .map((i) => `• ${[i.qty, i.unit, i.name].filter(Boolean).join(" ")}`)
      .join("\n");
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const providerName = PROVIDERS.find((p) => p.id === selectedProvider)?.name ?? "";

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
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={handleClose} />
          <div className="relative z-10 w-full max-w-sm bg-panel border border-raised rounded-2xl shadow-2xl">
            <div className="flex items-center justify-between px-6 py-5 border-b border-raised">
              <div className="flex items-center gap-2">
                {step === "list" && (
                  <button
                    onClick={() => setStep("order")}
                    className="w-7 h-7 flex items-center justify-center rounded-lg text-muted hover:text-ice hover:bg-raised transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                )}
                <h2 className="text-lg font-serif font-bold text-ice">
                  {step === "order" ? "Get ingredients" : "Shopping list"}
                </h2>
              </div>
              <button
                onClick={handleClose}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-muted hover:text-ice hover:bg-raised transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {step === "order" ? (
              <div className="px-6 py-6 space-y-5">
                {/* Servings adjuster */}
                <div>
                  <p className="text-xs font-mono text-muted uppercase tracking-wider mb-3">Servings</p>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setMultiplier((m) => Math.max(0.5, m - 0.5))}
                      className="w-8 h-8 rounded-lg bg-raised border border-raised text-ice hover:bg-slate transition-colors flex items-center justify-center text-lg"
                    >−</button>
                    <span className="text-ice font-serif text-2xl font-bold w-12 text-center">{currentServings}</span>
                    <button
                      onClick={() => setMultiplier((m) => Math.min(10, m + 0.5))}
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
                  You'll get a shopping list to take to your preferred store.
                </p>
              </div>
            ) : (
              <div className="px-6 py-6 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-mono text-muted uppercase tracking-wider">
                    {currentServings} servings · {shoppingList.filter((i) => !SKIP_UNITS.has(i.unit.toLowerCase())).length} items
                  </p>
                  <button
                    onClick={copyList}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-raised border border-raised rounded-lg text-xs text-mid hover:text-ice hover:border-slate transition-colors"
                  >
                    {copied ? (
                      <><Check className="w-3.5 h-3.5 text-green" /><span className="text-green">Copied</span></>
                    ) : (
                      <><Copy className="w-3.5 h-3.5" />Copy list</>
                    )}
                  </button>
                </div>

                <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {shoppingList
                    .filter((item) => !SKIP_UNITS.has(item.unit.toLowerCase()))
                    .map((item, i) => (
                      <li key={i} className="flex items-baseline gap-2 py-1.5 border-b border-raised/50 last:border-0">
                        <span className="font-mono text-xs text-signal w-16 shrink-0 text-right">
                          {[item.qty, abbr(item.unit)].filter(Boolean).join(" ")}
                        </span>
                        <span className="text-sm text-ice font-serif">{item.name}</span>
                      </li>
                    ))}
                </ul>

                {selectedProvider && (
                  <a
                    href={buildSearchUrl(selectedProvider, recipeTitle)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-signal text-white rounded-xl text-sm font-sans font-medium hover:bg-signal/90 transition-colors"
                  >
                    Search on {providerName}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
