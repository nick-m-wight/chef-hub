import Link from "next/link";
import { SignUpForm } from "@/components/auth/sign-up-form";

export default function SignUpPage() {
  return (
    <div className="max-w-xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-serif font-bold text-ice mb-2">Join ChefHub</h1>
        <p className="text-mid text-sm">Start your culinary journey today</p>
      </div>

      <SignUpForm />

      <p className="mt-6 text-center text-sm text-mid">
        Already have an account?{" "}
        <Link href="/sign-in" className="text-signal hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
