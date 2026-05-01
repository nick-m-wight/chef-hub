"use client";

import { useState } from "react";
import { Settings } from "lucide-react";

export function ManageSubscriptionButton() {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/customer-portal", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(`Billing portal error: ${data.error ?? "unknown"}`);
        setLoading(false);
      }
    } catch (err) {
      alert(`Billing portal error: ${err}`);
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="flex items-center gap-1.5 px-3 py-1.5 bg-raised border border-raised text-mid rounded-lg text-xs font-sans hover:text-ice hover:border-slate transition-colors disabled:opacity-50"
    >
      <Settings className="w-3 h-3" />
      {loading ? "Loading…" : "Manage"}
    </button>
  );
}
