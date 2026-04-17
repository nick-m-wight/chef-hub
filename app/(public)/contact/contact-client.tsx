"use client";

import { useState, useTransition } from "react";

const TOPICS = [
  { value: "general", label: "General" },
  { value: "chef", label: "Chef Inquiry" },
  { value: "partnership", label: "Partnership" },
  { value: "press", label: "Press" },
  { value: "other", label: "Other" },
] as const;

type Topic = (typeof TOPICS)[number]["value"];

export function ContactClient() {
  const [topic, setTopic] = useState<Topic>("general");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, name, email, message }),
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
        <h2 className="text-xl font-serif font-bold text-ice mb-2">Message sent.</h2>
        <p className="text-mid text-sm font-serif italic">
          We&apos;ll get back to you within 1–2 business days.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Topic */}
      <div>
        <label className="block text-sm font-mono text-mid mb-2">Topic</label>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setTopic(t.value)}
              className={`px-4 py-2 rounded-lg border text-sm transition-all ${
                topic === t.value
                  ? "border-signal bg-signal/10 text-ice"
                  : "border-muted text-mid hover:border-signal/50 hover:text-ice"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Name */}
      <div>
        <label className="block text-sm font-mono text-mid mb-2">Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          maxLength={80}
          required
          className="w-full bg-panel border border-raised rounded-lg px-4 py-3 text-ice placeholder-muted text-sm focus:outline-none focus:border-signal transition-colors"
        />
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-mono text-mid mb-2">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          maxLength={120}
          required
          className="w-full bg-panel border border-raised rounded-lg px-4 py-3 text-ice placeholder-muted text-sm focus:outline-none focus:border-signal transition-colors"
        />
      </div>

      {/* Message */}
      <div>
        <label className="block text-sm font-mono text-mid mb-2">Message</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what&apos;s on your mind…"
          maxLength={2000}
          required
          rows={6}
          className="w-full bg-panel border border-raised rounded-lg px-4 py-3 text-ice placeholder-muted text-sm focus:outline-none focus:border-signal transition-colors resize-none"
        />
        <p className="text-muted text-xs font-mono mt-1 text-right">
          {message.length}/2000
        </p>
      </div>

      {error && <p className="text-red text-sm font-mono">{error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="w-full py-3 bg-signal text-white rounded-lg font-medium text-sm disabled:opacity-50 transition-opacity"
      >
        {isPending ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
