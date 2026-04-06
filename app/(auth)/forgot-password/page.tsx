"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
    } else {
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-md mx-auto bg-panel rounded-lg border border-raised p-8 text-center space-y-4">
        <div className="text-green text-2xl font-serif">✓</div>
        <h3 className="text-xl font-serif">Check your email</h3>
        <p className="text-mid text-sm">
          We sent a password reset link to <strong className="text-ice">{email}</strong>.
          Click the link in the email to set a new password.
        </p>
        <Link href="/sign-in" className="block text-sm text-signal hover:text-sky transition-colors mt-4">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-panel rounded-lg border border-raised p-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-serif font-bold mb-2">Reset Password</h1>
        <p className="text-mid text-sm">
          Enter your email and we&apos;ll send you a reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red/10 border border-red/40 text-red text-sm">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-2">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className="w-full h-10 px-3 rounded-lg bg-raised border border-muted text-ice placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-signal text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-10 rounded-lg bg-signal text-white font-sans text-sm font-medium hover:bg-signal/90 transition-colors disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send Reset Link"}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-mid">
        <Link href="/sign-in" className="text-signal hover:underline">
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
