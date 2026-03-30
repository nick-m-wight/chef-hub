"use client";

import { useState } from "react";
import { CheckCircle } from "lucide-react";
import { StepBasicInfo, type BasicInfoData } from "@/components/apply/step-basic-info";
import { StepSocialConnect, type SocialData } from "@/components/apply/step-social-connect";
import { StepServices, type ServicesData } from "@/components/apply/step-services";

const STEPS = ["Basic Info", "Social Media", "Services"];

interface FormState {
  basic: BasicInfoData;
  social: SocialData;
  services: ServicesData;
}

const DEFAULT: FormState = {
  basic: { full_name: "", email: "", location: "", cuisine_types: [] },
  social: { instagram_handle: "", tiktok_handle: "", youtube_handle: "" },
  services: { offers_streaming: false, offers_in_home: false, offers_popup: false },
};

export function ApplyClient() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(DEFAULT);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit() {
    const res = await fetch("/api/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form.basic,
        instagram_handle: form.social.instagram_handle || null,
        tiktok_handle: form.social.tiktok_handle || null,
        youtube_handle: form.social.youtube_handle || null,
        ...form.services,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error((data as { error?: string }).error ?? "Submission failed");
    }

    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 px-4">
        <div className="w-16 h-16 rounded-full bg-green/10 flex items-center justify-center mb-6">
          <CheckCircle className="w-8 h-8 text-green" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-ice mb-3">
          Application Received
        </h2>
        <p className="text-mid text-sm max-w-sm">
          We&apos;ll review your application and reach out within a few days. Keep an eye
          on your inbox.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-serif font-bold text-ice mb-2">Apply to Cook</h1>
        <p className="text-mid text-sm">
          Join ChefHub — the Twin Cities culinary platform for chefs who want to
          stream, host, and earn.
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-0 mb-10">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono font-bold border-2 transition-colors ${
                  i < step
                    ? "bg-signal border-signal text-white"
                    : i === step
                    ? "border-signal text-signal bg-transparent"
                    : "border-muted text-muted bg-transparent"
                }`}
              >
                {i < step ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  i + 1
                )}
              </div>
              <span
                className={`mt-1 text-xs font-mono hidden sm:block ${
                  i === step ? "text-ice" : "text-muted"
                }`}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`w-12 h-0.5 mb-5 mx-1 transition-colors ${
                  i < step ? "bg-signal" : "bg-muted"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="bg-panel border border-raised rounded-2xl p-6 sm:p-8">
        {step === 0 && (
          <StepBasicInfo
            data={form.basic}
            onChange={(basic) => setForm((f) => ({ ...f, basic }))}
            onNext={() => setStep(1)}
          />
        )}
        {step === 1 && (
          <StepSocialConnect
            data={form.social}
            onChange={(social) => setForm((f) => ({ ...f, social }))}
            onNext={() => setStep(2)}
            onBack={() => setStep(0)}
          />
        )}
        {step === 2 && (
          <StepServices
            data={form.services}
            onChange={(services) => setForm((f) => ({ ...f, services }))}
            onSubmit={handleSubmit}
            onBack={() => setStep(1)}
          />
        )}
      </div>
    </div>
  );
}
