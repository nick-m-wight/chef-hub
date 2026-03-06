import Link from "next/link";
import { SignUpForm } from "@/components/auth/sign-up-form";

export default function SignUpPage() {
  return (
    <div className="bg-panel rounded-lg border border-raised p-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-serif font-bold mb-2">
          Join ChefHub
        </h1>
        <p className="text-mid">
          Start your culinary journey today
        </p>
      </div>

      <SignUpForm />

      <div className="mt-6 text-center text-sm text-mid">
        Already have an account?{" "}
        <Link href="/sign-in" className="text-signal hover:underline">
          Sign in
        </Link>
      </div>
    </div>
  );
}
