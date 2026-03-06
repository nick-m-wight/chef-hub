import Link from "next/link";
import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center space-y-6 max-w-md">
        <h1 className="text-8xl font-serif font-bold text-signal">404</h1>
        <h2 className="text-3xl font-serif font-bold">Page Not Found</h2>
        <p className="text-mid">
          This page doesn't exist. Maybe the chef changed their name?
        </p>
        <Link href="/">
          <Button variant="primary">Back to Home</Button>
        </Link>
      </div>
    </div>
  );
}
