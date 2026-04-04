"use client";

import { useState, useTransition } from "react";

const TYPES = [
  { value: "bug", label: "Bug Report", desc: "Something is broken" },
  { value: "feature", label: "Feature Request", desc: "Something you'd like to see" },
  { value: "praise", label: "Praise", desc: "Something you love" },
] as const;

type FeedbackType = (typeof TYPES)[number]["value"];

export function FeedbackClient() {
  const [type, setType] = useState<FeedbackType>("praise");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [isPending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, subject, body }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError((data as { error?: string }).error ?? "Something went wrong.");
        return;
      }
      setDone(true);
    });
  }

  if (done) {
    return (
      <div className="bg-panel border border-raised rounded-xl p-10 text-center">
        <p className="text-3xl mb-4">✓</p>
        <h2 className="text-xl font-serif font-bold text-ice mb-2">Got it — thank you.</h2>
        <p className="text-mid text-sm font-serif italic">
          We review every submission and use them to shape what we build next.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Type selector */}
      <div className="grid grid-cols-3 gap-3">
        {TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setType(t.value)}
            className={`text-left p-4 rounded-xl border transition-all ${
              type === t.value
                ? "border-signal bg-signal/10 text-ice"
                : "border-muted text-mid hover:border-signal/50 hover:text-ice"
            }`}
          >
            <p className="font-medium text-sm">{t.label}</p>
            <p className="text-xs font-mono mt-0.5 opacity-70">{t.desc}</p>
          </button>
        ))}
      </div>

      {/* Subject */}
      <div>
        <label className="block text-sm font-mono text-mid mb-2">Subject</label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Brief summary…"
          maxLength={120}
          required
          className="w-full bg-panel border border-raised rounded-lg px-4 py-3 text-ice placeholder-muted text-sm focus:outline-none focus:border-signal transition-colors"
        />
      </div>

      {/* Body */}
      <div>
        <label className="block text-sm font-mono text-mid mb-2">Details</label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Tell us more…"
          maxLength={3000}
          required
          rows={6}
          className="w-full bg-panel border border-raised rounded-lg px-4 py-3 text-ice placeholder-muted text-sm focus:outline-none focus:border-signal transition-colors resize-none"
        />
        <p className="text-muted text-xs font-mono mt-1 text-right">{body.length}/3000</p>
      </div>

      {error && <p className="text-red text-sm font-mono">{error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="w-full py-3 bg-signal text-white rounded-lg font-medium text-sm disabled:opacity-50 transition-opacity"
      >
        {isPending ? "Sending…" : "Send Feedback"}
      </button>

      <p className="text-center text-muted text-xs font-mono">
        You can submit anonymously — no account required.
      </p>
    </form>
  );
}
