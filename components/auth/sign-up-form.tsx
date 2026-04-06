"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Tv2, ChefHat } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button, Input } from "@/components/ui";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const viewerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be less than 20 characters")
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, and hyphens only"),
  displayName: z.string().min(2, "Display name must be at least 2 characters"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type ViewerFormData = z.infer<typeof viewerSchema>;

export function SignUpForm() {
  const router = useRouter();
  const [role, setRole] = useState<"viewer" | "chef">("viewer");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ViewerFormData>({
    resolver: zodResolver(viewerSchema),
  });

  const onSubmit = async (data: ViewerFormData) => {
    if (role === "chef") {
      const email = encodeURIComponent(data.email);
      router.push(`/apply?email=${email}`);
      return;
    }

    try {
      setError(null);
      const supabase = createClient();

      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            username: data.username,
            display_name: data.displayName,
            role: "viewer",
          },
        },
      });

      if (signUpError) throw signUpError;
      if (authData.user) setSuccess(true);
    } catch (err: Error | unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    }
  };

  const handleChefApply = () => {
    const email = getValues("email");
    const params = email ? `?email=${encodeURIComponent(email)}` : "";
    router.push(`/apply${params}`);
  };

  if (success) {
    return (
      <div className="bg-panel rounded-xl border border-raised p-10 text-center space-y-4">
        <div className="text-green text-3xl font-serif">✓</div>
        <h3 className="text-xl font-serif text-ice">Check your email</h3>
        <p className="text-mid text-sm">
          We sent you a confirmation link. Click it to complete your sign up.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-panel rounded-xl border border-raised overflow-hidden">

      {/* Role selector */}
      <div className="grid grid-cols-2">
        <button
          type="button"
          onClick={() => setRole("viewer")}
          className={`flex flex-col items-center gap-3 px-6 py-7 transition-all border-b-2 ${
            role === "viewer"
              ? "border-signal bg-signal/5 text-ice"
              : "border-transparent text-mid hover:text-ice hover:bg-raised/40"
          }`}
        >
          <Tv2 className={`w-6 h-6 transition-colors ${role === "viewer" ? "text-signal" : "text-muted"}`} />
          <div className="text-center">
            <div className="font-serif text-base font-semibold">Watch &amp; Learn</div>
            <div className="font-sans text-xs text-mid mt-0.5">Explore, stream, book chefs</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setRole("chef")}
          className={`flex flex-col items-center gap-3 px-6 py-7 transition-all border-b-2 border-l ${
            role === "chef"
              ? "border-amber bg-amber/5 text-ice border-l-raised"
              : "border-transparent border-l-raised text-mid hover:text-ice hover:bg-raised/40"
          }`}
        >
          <ChefHat className={`w-6 h-6 transition-colors ${role === "chef" ? "text-amber" : "text-muted"}`} />
          <div className="text-center">
            <div className="font-serif text-base font-semibold">Share My Craft</div>
            <div className="font-sans text-xs text-mid mt-0.5">Stream, teach, earn</div>
          </div>
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-5">
        {error && (
          <div className="p-3 rounded-lg bg-red/10 border border-red/40 text-red text-sm">
            {error}
          </div>
        )}

        {/* Email — shared */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-2">
            Email
          </label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red">{errors.email.message}</p>
          )}
        </div>

        {/* Viewer-only fields */}
        {role === "viewer" && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-2">
                  Password
                </label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  {...register("password")}
                />
                {errors.password && (
                  <p className="mt-1 text-sm text-red">{errors.password.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2">
                  Confirm Password
                </label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  {...register("confirmPassword")}
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="username" className="block text-sm font-medium mb-2">
                  Username
                </label>
                <Input
                  id="username"
                  type="text"
                  placeholder="your-username"
                  {...register("username")}
                />
                {errors.username && (
                  <p className="mt-1 text-sm text-red">{errors.username.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="displayName" className="block text-sm font-medium mb-2">
                  Display Name
                </label>
                <Input
                  id="displayName"
                  type="text"
                  placeholder="Your Name"
                  {...register("displayName")}
                />
                {errors.displayName && (
                  <p className="mt-1 text-sm text-red">{errors.displayName.message}</p>
                )}
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Creating account..." : "Create Account"}
            </Button>
          </>
        )}

        {/* Chef path */}
        {role === "chef" && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-amber/5 border border-amber/20 space-y-1">
              <p className="text-sm text-ice font-medium">Chef applications are reviewed by our team.</p>
              <p className="text-xs text-mid">
                You&apos;ll complete your profile, background check, and onboarding call during the application — no account needed upfront.
              </p>
            </div>
            <button
              type="button"
              onClick={handleChefApply}
              className="w-full py-2.5 rounded-lg bg-amber/15 border border-amber/40 text-amber font-sans text-sm font-medium hover:bg-amber/25 hover:border-amber/60 transition-colors"
            >
              Start My Application →
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
