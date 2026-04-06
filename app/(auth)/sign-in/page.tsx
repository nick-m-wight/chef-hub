import Link from "next/link";
import { SignInForm } from "@/components/auth/sign-in-form";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string }>;
}) {
  const { reset } = await searchParams;

  return (
    <div className="max-w-md mx-auto bg-panel rounded-lg border border-raised p-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-serif font-bold mb-2">
          Welcome Back
        </h1>
        <p className="text-mid">
          Sign in to your ChefHub account
        </p>
      </div>

      {reset === "success" && (
        <div className="mb-4 p-3 rounded-lg bg-green/10 border border-green/40 text-green text-sm text-center">
          Password updated — sign in with your new password.
        </div>
      )}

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
