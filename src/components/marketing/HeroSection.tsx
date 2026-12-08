import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface HeroSectionProps {
  nav?: React.ReactNode;
}

export default function HeroSection({ nav }: HeroSectionProps) {
  return (
    <>
      {nav}

      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#090A0F]">
        {/* Crisp geometric stepped fracture line echoing the KeepCoding mark */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 1200 720"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 0 540 L 360 540 L 360 360 L 840 360 L 840 180 L 1200 180"
            fill="none"
            stroke="#88BDA4"
            strokeOpacity="0.16"
            strokeWidth="1.5"
          />
          <line x1="360" y1="0" x2="360" y2="720" stroke="#ffffff" strokeOpacity="0.04" strokeWidth="1" />
          <line x1="840" y1="0" x2="840" y2="720" stroke="#ffffff" strokeOpacity="0.04" strokeWidth="1" />
        </svg>

        <div className="relative mx-auto flex min-h-[calc(100svh-4rem)] max-w-6xl flex-col justify-between px-4 py-6 sm:px-6 sm:py-10">
          {/* Top corner markers */}
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-3 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400 sm:text-[11px] sm:tracking-[0.16em]">
            <span className="whitespace-nowrap text-[#88BDA4]">00 // ZERO-AI GYM</span>
            <span className="whitespace-nowrap sm:hidden">5 LANGS · 60 DRILLS</span>
            <span className="hidden whitespace-nowrap sm:inline">05 LANGUAGES · 60 DRILLS</span>
          </div>

          {/* Stepped typographic monument: odd, sparse, zero code box */}
          <div className="my-auto py-8 sm:py-10">
            <h1 className="select-none font-extrabold uppercase leading-[0.88] tracking-[-0.045em] text-[clamp(3.6rem,16vw,9.25rem)]">
              <span className="block text-left text-[#F4F4F5]">Code</span>
              <span
                className="my-1 block text-center text-transparent sm:my-2"
                style={{ WebkitTextStroke: '1.5px rgba(244, 244, 245, 0.65)' }}
              >
                By
              </span>
              <span className="block text-right text-[#88BDA4]">Hand.</span>
            </h1>
          </div>

          {/* Bottom minimal action strip */}
          <div className="flex flex-col gap-5 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-xs text-sm leading-snug text-zinc-300">
              Isolated multi-file coding drills with zero autocomplete.
            </p>

            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Link
                href="/signup"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#88BDA4] px-6 py-2.5 text-sm font-semibold text-[#090A0F] transition-colors hover:bg-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090A0F]"
              >
                <span>Start Practicing</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                href="/challenges"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/[0.14] px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-zinc-200 transition-colors hover:border-[#88BDA4]/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
              >
                Browse 60 Drills
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
