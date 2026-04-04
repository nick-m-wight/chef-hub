"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CUISINES } from "@/lib/constants/cuisines";

const CUISINE_EMOJI: Record<string, string> = {
  Italian: "🍝",
  French: "🥐",
  Japanese: "🍣",
  Chinese: "🥟",
  Mexican: "🌮",
  Thai: "🍜",
  Indian: "🍛",
  American: "🍔",
  Mediterranean: "🫒",
  Korean: "🥘",
  Spanish: "🥘",
  Vietnamese: "🍲",
  Greek: "🫙",
  "Middle Eastern": "🧆",
  Brazilian: "🥩",
  Peruvian: "🍋",
  Caribbean: "🌴",
  African: "🌿",
  Fusion: "✨",
};

export function OnboardingClient({ displayName }: { displayName: string | null }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle(cuisine: string) {
    setSelected((prev) =>
      prev.includes(cuisine) ? prev.filter((c) => c !== cuisine) : [...prev, cuisine]
    );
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

        {/* Cuisine grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-8">
          {CUISINES.map((cuisine) => {
            const isSelected = selected.includes(cuisine);
            return (
              <button
                key={cuisine}
                onClick={() => toggle(cuisine)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border text-sm font-mono transition-all ${
                  isSelected
                    ? "border-signal bg-signal/10 text-ice"
                    : "border-muted text-mid hover:border-signal/50 hover:text-ice"
                }`}
              >
                <span className="text-2xl">{CUISINE_EMOJI[cuisine] ?? "🍽️"}</span>
                <span className="text-center leading-tight">{cuisine}</span>
              </button>
            );
          })}
        </div>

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
