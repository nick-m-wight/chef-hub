"use client";

import { useEffect } from "react";

export default function GlobalError({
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
    <html lang="en">
      <body className="bg-bg text-ice font-sans min-h-screen flex items-center justify-center p-4">
        <div className="text-center space-y-6 max-w-md">
          <h2 className="text-3xl font-serif font-bold text-red">
            Critical Error
          </h2>
          <p className="text-mid">
            A critical error occurred. Please refresh the page.
          </p>
          <button
            onClick={reset}
            className="px-4 py-2 bg-signal text-white rounded-lg hover:bg-signal/90 transition-colors"
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
