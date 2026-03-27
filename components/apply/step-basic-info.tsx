"use client";

import { useState } from "react";

const CUISINE_OPTIONS = [
  "American", "Barbecue", "Italian", "French", "Mexican", "Japanese",
  "Korean", "Chinese", "Thai", "Indian", "Mediterranean", "Middle Eastern",
  "Greek", "Spanish", "Vietnamese", "Caribbean", "African", "Latin American",
  "Eastern European", "Pastry & Baking", "Fusion", "Farm-to-Table", "Other",
];

export interface BasicInfoData {
  full_name: string;
  email: string;
  location: string;
  cuisine_types: string[];
}

interface Props {
  data: BasicInfoData;
  onChange: (data: BasicInfoData) => void;
  onNext: () => void;
}

export function StepBasicInfo({ data, onChange, onNext }: Props) {
  const [errors, setErrors] = useState<Partial<Record<keyof BasicInfoData, string>>>({});

  function validate(): boolean {
    const e: Partial<Record<keyof BasicInfoData, string>> = {};
    if (!data.full_name.trim()) e.full_name = "Name is required";
    if (!data.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
      e.email = "Valid email is required";
    if (!data.location.trim()) e.location = "Location is required";
    if (data.cuisine_types.length === 0) e.cuisine_types = "Select at least one cuisine";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleNext() {
    if (validate()) onNext();
  }

  function toggleCuisine(c: string) {
    const next = data.cuisine_types.includes(c)
      ? data.cuisine_types.filter((x) => x !== c)
      : [...data.cuisine_types, c];
    onChange({ ...data, cuisine_types: next });
  }

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-xs font-mono text-mid uppercase tracking-wider mb-2">
          Full Name
        </label>
        <input
          type="text"
          value={data.full_name}
          onChange={(e) => onChange({ ...data, full_name: e.target.value })}
          placeholder="Julia Child"
          className="w-full bg-raised border border-muted rounded-lg px-4 py-3 text-ice placeholder-muted focus:outline-none focus:border-signal transition-colors"
        />
        {errors.full_name && (
          <p className="mt-1 text-xs text-red font-mono">{errors.full_name}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-mono text-mid uppercase tracking-wider mb-2">
          Email
        </label>
        <input
          type="email"
          value={data.email}
          onChange={(e) => onChange({ ...data, email: e.target.value })}
          placeholder="you@example.com"
          className="w-full bg-raised border border-muted rounded-lg px-4 py-3 text-ice placeholder-muted focus:outline-none focus:border-signal transition-colors"
        />
        {errors.email && (
          <p className="mt-1 text-xs text-red font-mono">{errors.email}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-mono text-mid uppercase tracking-wider mb-2">
          Location
        </label>
        <input
          type="text"
          value={data.location}
          onChange={(e) => onChange({ ...data, location: e.target.value })}
          placeholder="Minneapolis, MN"
          className="w-full bg-raised border border-muted rounded-lg px-4 py-3 text-ice placeholder-muted focus:outline-none focus:border-signal transition-colors"
        />
        {errors.location && (
          <p className="mt-1 text-xs text-red font-mono">{errors.location}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-mono text-mid uppercase tracking-wider mb-2">
          Cuisine Types
        </label>
        <div className="flex flex-wrap gap-2">
          {CUISINE_OPTIONS.map((c) => {
            const active = data.cuisine_types.includes(c);
            return (
              <button
                key={c}
                type="button"
                onClick={() => toggleCuisine(c)}
                className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-colors ${
                  active
                    ? "bg-signal border-signal text-white"
                    : "bg-transparent border-muted text-mid hover:border-signal hover:text-ice"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
        {errors.cuisine_types && (
          <p className="mt-2 text-xs text-red font-mono">{errors.cuisine_types}</p>
        )}
      </div>

      <button
        type="button"
        onClick={handleNext}
        className="w-full bg-signal text-white font-sans font-semibold py-3 rounded-lg hover:bg-signal/90 transition-colors"
      >
        Continue
      </button>
    </div>
  );
}
