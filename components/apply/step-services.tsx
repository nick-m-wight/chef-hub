"use client";

import { useState } from "react";
import { Video, Home, Tent, Loader2 } from "lucide-react";

export interface ServicesData {
  offers_streaming: boolean;
  offers_in_home: boolean;
  offers_popup: boolean;
}

interface Props {
  data: ServicesData;
  onChange: (data: ServicesData) => void;
  onSubmit: () => Promise<void>;
  onBack: () => void;
}

const SERVICES = [
  {
    key: "offers_streaming" as const,
    label: "Live Streaming",
    description: "Cook live for viewers on ChefHub",
    icon: Video,
  },
  {
    key: "offers_in_home" as const,
    label: "In-Home Dining",
    description: "Private chef experiences at clients' homes",
    icon: Home,
  },
  {
    key: "offers_popup" as const,
    label: "Popup Events",
    description: "Host ticketed popup dinners and events",
    icon: Tent,
  },
];

export function StepServices({ data, onChange, onSubmit, onBack }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasAtLeastOne =
    data.offers_streaming || data.offers_in_home || data.offers_popup;

  async function handleSubmit() {
    if (!hasAtLeastOne) return;
    setLoading(true);
    setError(null);
    try {
      await onSubmit();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <p className="text-mid text-sm">
        Which services do you want to offer on ChefHub? Select all that apply.
      </p>

      <div className="space-y-3">
        {SERVICES.map(({ key, label, description, icon: Icon }) => {
          const checked = data[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange({ ...data, [key]: !checked })}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-colors text-left ${
                checked
                  ? "border-signal bg-signal/10"
                  : "border-muted bg-raised hover:border-signal/50"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  checked ? "bg-signal text-white" : "bg-slate text-mid"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className={`font-sans font-semibold text-sm ${checked ? "text-ice" : "text-mid"}`}>
                  {label}
                </p>
                <p className="text-muted text-xs mt-0.5">{description}</p>
              </div>
              <div
                className={`ml-auto w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center ${
                  checked ? "border-signal bg-signal" : "border-muted"
                }`}
              >
                {checked && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {!hasAtLeastOne && (
        <p className="text-xs text-amber font-mono">
          Select at least one service to submit.
        </p>
      )}

      {error && (
        <p className="text-xs text-red font-mono">{error}</p>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="flex-1 bg-raised border border-muted text-mid font-sans font-semibold py-3 rounded-lg hover:text-ice hover:border-signal transition-colors disabled:opacity-40"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!hasAtLeastOne || loading}
          className="flex-1 bg-signal text-white font-sans font-semibold py-3 rounded-lg hover:bg-signal/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {loading ? "Submitting…" : "Submit Application"}
        </button>
      </div>
    </div>
  );
}
