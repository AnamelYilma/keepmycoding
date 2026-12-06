import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-4 py-16 font-sans">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/70 p-8 text-center shadow-xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-zinc-700 bg-zinc-800/80 text-[#88bda4]">
          <Compass size={22} aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
          We could not find that page
        </h1>
        <p className="mt-2.5 text-sm leading-6 text-zinc-400">
          The link may have been mistyped, moved, or removed. Please check the address or head back to your challenges.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/challenges"
            className="inline-flex items-center justify-center rounded-full bg-[#88bda4] px-5 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88bda4]"
          >
            Browse challenges
          </Link>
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
