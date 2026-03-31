"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui";

export default function StudioError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center space-y-6 max-w-md">
        <h2 className="text-3xl font-serif font-bold text-red">Studio error</h2>
        <p className="text-mid">
          Something went wrong in your studio. Your content is safe — try reloading this page.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button onClick={reset} variant="primary">Try Again</Button>
          <Link href="/studio"><Button variant="secondary">Studio Home</Button></Link>
        </div>
      </div>
    </div>
  );
}
