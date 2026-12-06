'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, RotateCcw } from 'lucide-react';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled page error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-4 py-16 font-sans">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/70 p-8 text-center shadow-xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/10 text-rose-400">
          <AlertCircle size={22} aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
          Something went wrong on our end
        </h1>
        <p className="mt-2.5 text-sm leading-6 text-zinc-400">
          We ran into an unexpected problem loading this page. Please try again, or head back home.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#88bda4] px-5 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88bda4]"
          >
            <RotateCcw size={15} aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
