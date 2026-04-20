"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import "flag-icons/css/flag-icons.min.css";
import { POPULAR_CUISINES, CUISINE_FLAG, SEARCHABLE_CUISINES } from "@/lib/constants/cuisines";

function FlagIcon({ cuisine }: { cuisine: string }) {
  const code = CUISINE_FLAG[cuisine as keyof typeof CUISINE_FLAG];
  if (!code) return null;
  return (
    <span
      className={`fi fi-${code}`}
      style={{ width: "2.5rem", height: "1.875rem", borderRadius: "2px", display: "inline-block", backgroundSize: "cover" }}
    />
  );
}

export function OnboardingClient({ displayName }: { displayName: string | null }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const popularSet = new Set<string>(POPULAR_CUISINES);

  const searchResults = query.trim().length > 0
    ? SEARCHABLE_CUISINES.filter(
        (c) => c.toLowerCase().includes(query.toLowerCase()) && !popularSet.has(c)
      ).slice(0, 8)
    : [];

  // Cuisines selected via search (not in popular grid)
  const extraSelected = selected.filter((c) => !popularSet.has(c));

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function toggle(cuisine: string) {
    setSelected((prev) =>
      prev.includes(cuisine) ? prev.filter((c) => c !== cuisine) : [...prev, cuisine]
    );
  }

  function selectFromSearch(cuisine: string) {
    if (!selected.includes(cuisine)) {
      setSelected((prev) => [...prev, cuisine]);
    }
    setQuery("");
    setShowDropdown(false);
  }

  function handleSubmit() {
    if (selected.length === 0) {
      setError("Pick at least one cuisine to personalize your feed.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cuisines: selected }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError((data as { error?: string }).error ?? "Something went wrong. Try again.");
        return;
      }
      router.replace("/dashboard");
    });
  }

  function handleSkip() {
    startTransition(async () => {
      await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cuisines: [] }),
      });
      router.replace("/dashboard");
    });
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-serif font-bold text-ice mb-3">
            {displayName ? `Welcome, ${displayName}` : "Welcome to ChefHub"}
          </h1>
          <p className="text-mid text-lg font-serif italic">
            What kinds of cooking light your fire?
          </p>
          <p className="text-muted text-sm mt-2 font-mono">
            We&apos;ll connect you with chefs who match your taste.
          </p>
        </div>

        {/* Popular cuisines grid */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 mb-6">
          {POPULAR_CUISINES.map((cuisine) => {
            const isSelected = selected.includes(cuisine);
            return (
              <button
                key={cuisine}
                onClick={() => toggle(cuisine)}
                className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-xs font-mono transition-all ${
                  isSelected
                    ? "border-signal bg-signal/10 text-ice"
                    : "border-muted text-mid hover:border-signal/50 hover:text-ice"
                }`}
              >
                <FlagIcon cuisine={cuisine} />
                <span className="text-center leading-tight">{cuisine}</span>
              </button>
            );
          })}
        </div>

        {/* Search for more cuisines */}
        <div className="relative mb-6" ref={searchRef}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setShowDropdown(true); }}
              onFocus={() => setShowDropdown(true)}
              placeholder="Search more cuisines…"
              className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-raised border border-raised text-ice text-sm font-mono placeholder:text-muted focus:outline-none focus:border-signal transition-colors"
            />
          </div>

          {showDropdown && searchResults.length > 0 && (
            <div className="absolute z-20 mt-1 w-full bg-panel border border-raised rounded-xl shadow-xl overflow-hidden">
              {searchResults.map((cuisine) => {
                const isSelected = selected.includes(cuisine);
                return (
                  <button
                    key={cuisine}
                    onClick={() => selectFromSearch(cuisine)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-mono text-left hover:bg-raised transition-colors ${
                      isSelected ? "text-signal" : "text-ice"
                    }`}
                  >
                    <FlagIcon cuisine={cuisine} />
                    <span>{cuisine}</span>
                    {isSelected && <span className="ml-auto text-xs text-signal">✓</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Extra selected chips (from search, not in popular grid) */}
        {extraSelected.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {extraSelected.map((cuisine) => (
              <span
                key={cuisine}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-signal/10 border border-signal text-ice text-xs font-mono"
              >
                <FlagIcon cuisine={cuisine} />
                {cuisine}
                <button
                  onClick={() => toggle(cuisine)}
                  className="ml-0.5 text-muted hover:text-red transition-colors"
                  aria-label={`Remove ${cuisine}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {error && (
          <p className="text-red text-sm font-mono text-center mb-4">{error}</p>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-3 justify-center">
          <button
            onClick={handleSubmit}
            disabled={isPending}
            className="w-full sm:w-auto px-8 py-3 bg-signal text-white rounded-lg font-medium text-sm disabled:opacity-50 transition-opacity"
          >
            {isPending ? "Setting up your feed…" : `Get Started${selected.length > 0 ? ` (${selected.length} selected)` : ""}`}
          </button>
          <button
            onClick={handleSkip}
            disabled={isPending}
            className="text-muted text-sm font-mono hover:text-mid transition-colors disabled:opacity-50"
          >
            Skip for now
          </button>
        </div>

        <p className="text-center text-muted text-xs font-mono mt-6">
          You can always explore all chefs from the homepage.
        </p>
      </div>
    </main>
  );
}
