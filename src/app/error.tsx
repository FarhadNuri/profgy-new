"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log unexpected runtime errors to an error reporting service if available
    console.error("Runtime application error:", error);
  }, [error]);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <div className="glass p-8 sm:p-12 rounded-card max-w-lg w-full space-y-6 border border-white/10 shadow-2xl">
        <span className="text-4xl block">⚠️</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Something went wrong
        </h1>
        <p className="text-muted text-sm leading-relaxed max-w-md mx-auto">
          An unexpected error occurred while rendering this page. You can try reloading or return home.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-btn bg-primary text-white font-semibold text-xs hover:brightness-110 transition-all cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-btn bg-white/10 text-white font-semibold text-xs hover:bg-white/20 transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    </main>
  );
}
