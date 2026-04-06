"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button, Input } from "@/components/ui";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const signUpSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be less than 20 characters")
    .regex(/^[a-z0-9-]+$/, "Username can only contain lowercase letters, numbers, and hyphens"),
  displayName: z.string().min(2, "Display name must be at least 2 characters"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type SignUpFormData = z.infer<typeof signUpSchema>;

export function SignUpForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = async (data: SignUpFormData) => {
    try {
      setError(null);
      const supabase = createClient();

      // Sign up the user - the database trigger will create profile automatically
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

      if (authData.user) {
        setSuccess(true);
      }
    } catch (err: Error | unknown) {
      console.error("Sign up error:", err);
      if (err instanceof Error) {
        // Show the actual error in development
        setError(err.message);
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    }
  };

  if (success) {
    return (
      <div className="text-center space-y-4">
        <div className="text-green text-2xl font-serif">✓</div>
        <h3 className="text-xl font-serif">Check your email</h3>
        <p className="text-mid">
          We sent you a confirmation link. Click it to complete your sign up.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <div className="p-3 rounded-lg bg-red/10 border border-red/40 text-red text-sm">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium mb-2">
          Email
        </label>
        <Input
          id="email"
          type="email"
          placeholder="chef@example.com"
          {...register("email")}
        />
        {errors.email && (
          <p className="mt-1 text-sm text-red">{errors.email.message}</p>
        )}
      </div>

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

      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Creating account..." : "Sign Up"}
      </Button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-raised" />
        </div>
        <div className="relative flex justify-center text-xs text-muted uppercase tracking-wider">
          <span className="bg-panel px-3">or</span>
        </div>
      </div>

      <Link
        href="/apply"
        className="flex flex-col items-center gap-1 w-full p-4 rounded-lg border border-amber/30 bg-amber/5 hover:bg-amber/10 hover:border-amber/50 transition-colors group"
      >
        <span className="font-serif text-base text-amber group-hover:text-gold transition-colors">
          Are you a chef?
        </span>
        <span className="font-sans text-xs text-mid">
          Apply to share your craft on the platform →
        </span>
      </Link>
    </form>
  );
}
