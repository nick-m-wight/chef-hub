"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      if (error.message.toLowerCase().includes("session")) {
        setError("This reset link has expired or already been used. Please request a new one.");
      } else {
        setError(error.message);
      }
    } else {
      await supabase.auth.signOut({ scope: "others" });
      router.push("/sign-in?reset=success");
    }
  };

  return (
    <div className="max-w-md mx-auto bg-panel rounded-lg border border-raised p-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-serif font-bold mb-2">Set New Password</h1>
        <p className="text-mid text-sm">Choose a new password for your account.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red/10 border border-red/40 text-red text-sm">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-2">
            New Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full h-10 px-3 rounded-lg bg-raised border border-muted text-ice placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-signal text-sm"
          />
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2">
            Confirm New Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full h-10 px-3 rounded-lg bg-raised border border-muted text-ice placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-signal text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-10 rounded-lg bg-signal text-white font-sans text-sm font-medium hover:bg-signal/90 transition-colors disabled:opacity-50"
        >
          {loading ? "Updating..." : "Update Password"}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-mid">
        Link expired?{" "}
        <Link href="/forgot-password" className="text-signal hover:text-sky transition-colors">
          Request a new one
        </Link>
      </div>
    </div>
  );
}
