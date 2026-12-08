import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function DeliberatePracticeCTA() {
  return (
    <section className="border-b border-white/[0.08] bg-[#090A0F]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 sm:py-20 lg:flex-row lg:items-center">
        <div className="space-y-2">
          <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#88BDA4]">
            07 // START
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#F4F4F5] sm:text-5xl">
            One rep today.
          </h2>
        </div>

        <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
          <Link
            href="/signup"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#88BDA4] px-6 py-2.5 text-sm font-semibold text-[#090A0F] transition-colors hover:bg-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090A0F]"
          >
            <span>Start Practicing</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link
            href="/prompt"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/[0.14] px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-zinc-200 transition-colors hover:border-[#88BDA4]/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
          >
            Prompt Wizard
          </Link>
        </div>
      </div>
    </section>
  );
}
