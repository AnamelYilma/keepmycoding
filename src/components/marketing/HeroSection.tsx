import Link from 'next/link';
import { ArrowRight, Terminal } from 'lucide-react';
import InteractiveHeroWorkbench from './InteractiveHeroWorkbench';

interface HeroSectionProps {
  nav?: React.ReactNode;
}

export default function HeroSection({ nav }: HeroSectionProps) {
  return (
    <>
      {nav}

      <section className="relative border-b border-white/[0.08] bg-[#090A0F] bg-grid-subtle">
        <div className="mx-auto max-w-6xl px-4 pt-4 pb-10 sm:px-6 sm:pt-8 sm:pb-14">
          {/* Architectural top telemetry bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5 font-mono text-[11px] uppercase tracking-wider text-zinc-400 sm:mb-7 sm:pb-3.5">
            <span className="text-[#88BDA4]">00 // ZERO-AI CODING GYM</span>
            <span className="hidden sm:inline">60 DRILLS · 5 LANGUAGES · 10 TRACKS · MCP READY</span>
          </div>

          {/* Full-width centered vertical statement (no split columns) */}
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-balance text-[clamp(2rem,5.2vw,4.25rem)] font-extrabold leading-[1.03] tracking-[-0.03em] text-[#F4F4F5]">
              AI writes the code.
              <span className="mt-1 block text-[#88BDA4]">Keep your instincts.</span>
            </h1>

            <p className="mx-auto mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-zinc-300 sm:mt-4 sm:text-base">
              Solve real backend, frontend, and security bugs by hand in an isolated multi-file editor with zero autocomplete, then verify your logic against an independent judge.
            </p>

            {/* Thumb-ready mobile & crisp desktop CTAs */}
            <div className="mt-5 flex flex-col items-stretch justify-center gap-2.5 sm:mt-6 sm:flex-row sm:items-center sm:gap-3">
              <Link
                href="/signup"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#88BDA4] px-6 py-2.5 text-sm font-semibold text-[#090A0F] transition-colors hover:bg-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090A0F]"
              >
                <span>Start Practicing Free</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>

              <Link
                href="/challenges"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/[0.14] bg-[#12151e] px-5 py-2.5 text-sm font-medium text-[#F4F4F5] transition-colors hover:border-[#88BDA4]/45 hover:bg-[#181c28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
              >
                <Terminal size={15} className="text-[#88BDA4]" aria-hidden="true" />
                <span>Explore 60 Challenges</span>
              </Link>
            </div>
          </div>

          {/* Live full-width interactive product stage */}
          <div id="live-workbench" className="mt-6 scroll-mt-20 sm:mt-8">
            <InteractiveHeroWorkbench />
          </div>
        </div>
      </section>
    </>
  );
}
