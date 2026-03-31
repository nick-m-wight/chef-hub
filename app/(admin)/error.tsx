"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui";

export default function AdminError({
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
        <h2 className="text-3xl font-serif font-bold text-red">Admin error</h2>
        <p className="text-mid text-sm font-mono">
          {error.digest ?? "Unexpected error in admin panel"}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button onClick={reset} variant="primary">Try Again</Button>
          <Link href="/admin/dashboard"><Button variant="secondary">Dashboard</Button></Link>
        </div>
      </div>
    </div>
  );
}
