"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button, Input } from "@/components/ui";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const signUpSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be less than 20 characters")
    .regex(/^[a-z0-9-]+$/, "Username can only contain lowercase letters, numbers, and hyphens"),
  displayName: z.string().min(2, "Display name must be at least 2 characters"),
  role: z.enum(["viewer", "chef"]),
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
    watch,
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      role: "viewer",
    },
  });

  const role = watch("role");

  const onSubmit = async (data: SignUpFormData) => {
    try {
      setError(null);
      const supabase = createClient();

      // Sign up the user
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            username: data.username,
            display_name: data.displayName,
            role: data.role,
          },
        },
      });

      if (signUpError) throw signUpError;

      if (authData.user) {
        // Create profile
        const { error: profileError } = await supabase.from("profiles").insert({
          id: authData.user.id,
          username: data.username,
          display_name: data.displayName,
          role: data.role,
        });

        if (profileError) throw profileError;

        // If chef, create chef profile
        if (data.role === "chef") {
          const slug = data.username; // Simple slug generation
          const { error: chefError } = await supabase.from("chefs").insert({
            id: authData.user.id,
            slug,
            is_approved: false,
          });

          if (chefError) throw chefError;
        }

        setSuccess(true);
      }
    } catch (err: Error | unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An error occurred during sign up");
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

      <div>
        <label className="block text-sm font-medium mb-3">I'm here to...</label>
        <div className="space-y-2">
          <label className="flex items-center gap-3 p-4 rounded-lg border border-muted hover:border-signal cursor-pointer bg-panel">
            <input
              type="radio"
              value="viewer"
              {...register("role")}
              className="w-4 h-4 text-signal"
            />
            <div>
              <div className="font-medium">Watch & Learn</div>
              <div className="text-sm text-mid">
                Explore chefs, watch streams, book experiences
              </div>
            </div>
          </label>

          <label className="flex items-center gap-3 p-4 rounded-lg border border-muted hover:border-signal cursor-pointer bg-panel">
            <input
              type="radio"
              value="chef"
              {...register("role")}
              className="w-4 h-4 text-signal"
            />
            <div>
              <div className="font-medium">Share My Craft</div>
              <div className="text-sm text-mid">
                Stream, teach, and monetize my culinary skills
              </div>
            </div>
          </label>
        </div>
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Creating account..." : "Sign Up"}
      </Button>
    </form>
  );
}
