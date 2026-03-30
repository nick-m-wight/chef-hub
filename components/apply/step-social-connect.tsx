"use client";

import { Instagram, Youtube } from "lucide-react";

// TikTok icon (lucide doesn't have one)
function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z" />
    </svg>
  );
}

export interface SocialData {
  instagram_handle: string;
  tiktok_handle: string;
  youtube_handle: string;
}

interface Props {
  data: SocialData;
  onChange: (data: SocialData) => void;
  onNext: () => void;
  onBack: () => void;
}

export function StepSocialConnect({ data, onChange, onNext, onBack }: Props) {
  const hasAtLeastOne =
    data.instagram_handle.trim() ||
    data.tiktok_handle.trim() ||
    data.youtube_handle.trim();

  const socials = [
    {
      key: "instagram_handle" as const,
      label: "Instagram",
      placeholder: "@yourhandle",
      icon: <Instagram className="w-5 h-5" />,
      color: "from-purple-500 to-pink-500",
      prefix: "@",
    },
    {
      key: "tiktok_handle" as const,
      label: "TikTok",
      placeholder: "@yourhandle",
      icon: <TikTokIcon className="w-5 h-5" />,
      color: "from-slate-800 to-slate-700",
      prefix: "@",
    },
    {
      key: "youtube_handle" as const,
      label: "YouTube",
      placeholder: "@yourchannel",
      icon: <Youtube className="w-5 h-5" />,
      color: "from-red-600 to-red-500",
      prefix: "@",
    },
  ];

  return (
    <div className="space-y-6">
      <p className="text-mid text-sm">
        Share your cooking content handles. We review your content as part of the
        application — at least one is required.
      </p>

      {socials.map(({ key, label, placeholder, icon, color, prefix }) => (
        <div key={key}>
          <label className="block text-xs font-mono text-mid uppercase tracking-wider mb-2">
            {label}
            <span className="ml-1 text-muted normal-case">(optional)</span>
          </label>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center text-white shrink-0`}>
              {icon}
            </div>
            <div className="flex-1 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted font-mono text-sm pointer-events-none">
                {prefix}
              </span>
              <input
                type="text"
                value={data[key].replace(/^@/, "")}
                onChange={(e) =>
                  onChange({ ...data, [key]: e.target.value.replace(/^@/, "") })
                }
                placeholder={placeholder.replace(/^@/, "")}
                className="w-full bg-raised border border-muted rounded-lg pl-7 pr-4 py-3 text-ice placeholder-muted focus:outline-none focus:border-signal transition-colors font-mono text-sm"
              />
            </div>
          </div>
        </div>
      ))}

      {!hasAtLeastOne && (
        <p className="text-xs text-amber font-mono">
          At least one social handle is required to continue.
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 bg-raised border border-muted text-mid font-sans font-semibold py-3 rounded-lg hover:text-ice hover:border-signal transition-colors"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!hasAtLeastOne}
          className="flex-1 bg-signal text-white font-sans font-semibold py-3 rounded-lg hover:bg-signal/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
