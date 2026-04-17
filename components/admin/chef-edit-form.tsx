"use client";

import { useState, useTransition } from "react";
import { updateChef } from "@/lib/actions/admin";
import { CheckCircle, Loader2 } from "lucide-react";

const BACKGROUND_STATUSES = ["pending", "clear", "consider", "suspended"] as const;
const RESTREAM_TIERS = ["", "starter", "pro", "max"] as const;

interface ChefEditFormProps {
  chef: {
    id: string;
    slug: string | null;
    tagline: string | null;
    location: string | null;
    base_rate: number | null;
    cuisines: string[] | null;
    is_approved: boolean;
    is_verified: boolean;
    servsafe_verified: boolean;
    background_check_status: string | null;
    restream_add_on: string | null;
    stripe_account_id: string | null;
    mux_stream_key: string | null;
    mux_stream_id: string | null;
  };
  profile: {
    display_name: string | null;
    username: string;
    avatar_url: string | null;
    bio: string | null;
  } | null;
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted mt-1">{hint}</p>}
    </div>
  );
}

const inputCls = "w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal";
const selectCls = "w-full bg-deep border border-raised rounded-lg px-3 py-2 text-ice text-sm focus:outline-none focus:ring-1 focus:ring-signal";

export function ChefEditForm({ chef, profile }: ChefEditFormProps) {
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setSaved(false);
    setError(null);

    startTransition(async () => {
      const result = await updateChef(chef.id, formData);
      if (result.success) {
        setSaved(true);
      } else {
        setError(result.error ?? "Save failed");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">

      {/* ── Profile ───────────────────────────────── */}
      <section>
        <p className="text-xs font-mono text-signal uppercase tracking-widest mb-4">Profile</p>
        <div className="space-y-4">
          <Field label="Display name">
            <input name="display_name" defaultValue={profile?.display_name ?? ""} className={inputCls} placeholder="Jane Smith" />
          </Field>
          <Field label="Username" hint="Read-only — managed by auth">
            <input value={profile?.username ?? ""} readOnly className={`${inputCls} opacity-50 cursor-not-allowed`} />
          </Field>
          <Field label="Bio">
            <textarea name="bio" defaultValue={profile?.bio ?? ""} rows={3} className={`${inputCls} resize-none`} placeholder="A short bio shown on the chef's public profile." />
          </Field>
        </div>
      </section>

      {/* ── Chef details ──────────────────────────── */}
      <section>
        <p className="text-xs font-mono text-signal uppercase tracking-widest mb-4">Chef Details</p>
        <div className="space-y-4">
          <Field label="Slug" hint="URL: /chef/[slug] — lowercase letters, numbers, hyphens only">
            <input name="slug" defaultValue={chef.slug ?? ""} className={inputCls} placeholder="jane-smith" pattern="[a-z0-9-]+" />
          </Field>
          <Field label="Tagline" hint="Short line shown under name on profile">
            <input name="tagline" defaultValue={chef.tagline ?? ""} className={inputCls} placeholder="Farm-to-table with a French accent" />
          </Field>
          <Field label="Location">
            <input name="location" defaultValue={chef.location ?? ""} className={inputCls} placeholder="Minneapolis, MN" />
          </Field>
          <Field label="Base rate ($/hr)" hint="Hourly rate for in-home bookings">
            <input name="base_rate" type="number" min="0" step="0.01" defaultValue={chef.base_rate != null ? (chef.base_rate / 100).toFixed(2) : ""} className={inputCls} placeholder="150.00" />
          </Field>
          <Field label="Cuisines" hint="Comma-separated. E.g. French, Italian, Thai">
            <input name="cuisines" defaultValue={(chef.cuisines ?? []).join(", ")} className={inputCls} placeholder="French, Italian" />
          </Field>
        </div>
      </section>

      {/* ── Status flags ──────────────────────────── */}
      <section>
        <p className="text-xs font-mono text-signal uppercase tracking-widest mb-4">Status</p>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Approved to operate">
            <select name="is_approved" defaultValue={chef.is_approved ? "true" : "false"} className={selectCls}>
              <option value="true">Yes — approved</option>
              <option value="false">No — pending</option>
            </select>
          </Field>
          <Field label="Verified badge">
            <select name="is_verified" defaultValue={chef.is_verified ? "true" : "false"} className={selectCls}>
              <option value="true">Verified</option>
              <option value="false">Not verified</option>
            </select>
          </Field>
          <Field label="ServSafe certified">
            <select name="servsafe_verified" defaultValue={chef.servsafe_verified ? "true" : "false"} className={selectCls}>
              <option value="true">Certified</option>
              <option value="false">Not certified</option>
            </select>
          </Field>
          <Field label="Background check">
            <select name="background_check_status" defaultValue={chef.background_check_status ?? "pending"} className={selectCls}>
              {BACKGROUND_STATUSES.map(s => (
                <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      {/* ── Add-ons ───────────────────────────────── */}
      <section>
        <p className="text-xs font-mono text-signal uppercase tracking-widest mb-4">Add-ons</p>
        <div className="space-y-4">
          <Field label="Restream tier">
            <select name="restream_add_on" defaultValue={chef.restream_add_on ?? ""} className={selectCls}>
              {RESTREAM_TIERS.map(t => (
                <option key={t} value={t}>{t === "" ? "None" : t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      {/* ── Read-only integrations ────────────────── */}
      <section>
        <p className="text-xs font-mono text-signal uppercase tracking-widest mb-4">Integrations (read-only)</p>
        <div className="space-y-4">
          <Field label="Stripe account ID">
            <input value={chef.stripe_account_id ?? "Not connected"} readOnly className={`${inputCls} opacity-50 cursor-not-allowed font-mono text-xs`} />
          </Field>
          <Field label="Mux stream ID">
            <input value={chef.mux_stream_id ?? "—"} readOnly className={`${inputCls} opacity-50 cursor-not-allowed font-mono text-xs`} />
          </Field>
          <Field label="Mux stream key" hint="Masked for security">
            <input value={chef.mux_stream_key ? "••••••••••••••••" : "—"} readOnly className={`${inputCls} opacity-50 cursor-not-allowed font-mono text-xs`} />
          </Field>
        </div>
      </section>

      {/* Save */}
      <div className="flex items-center gap-4 pt-2 border-t border-raised">
        <button
          type="submit"
          disabled={pending}
          className="flex items-center gap-2 px-5 py-2.5 bg-signal text-white rounded-lg text-sm font-sans hover:bg-signal/90 transition-colors disabled:opacity-50"
        >
          {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          {pending ? "Saving…" : "Save changes"}
        </button>
        {saved && (
          <span className="flex items-center gap-1.5 text-green text-sm">
            <CheckCircle className="w-4 h-4" /> Saved
          </span>
        )}
        {error && <span className="text-red text-sm">{error}</span>}
      </div>
    </form>
  );
}
