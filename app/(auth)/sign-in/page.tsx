import Link from "next/link";
import { SignInForm } from "@/components/auth/sign-in-form";

export default function SignInPage() {
  return (
    <div className="bg-panel rounded-lg border border-raised p-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-serif font-bold mb-2">
          Welcome Back
        </h1>
        <p className="text-mid">
          Sign in to your ChefHub account
        </p>
      </div>

      <SignInForm />

      <div className="mt-6 text-center text-sm text-mid">
        Don't have an account?{" "}
        <Link href="/sign-up" className="text-signal hover:underline">
          Sign up
        </Link>
      </div>
    </div>
  );
}
