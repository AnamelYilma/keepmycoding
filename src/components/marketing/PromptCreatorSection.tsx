import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const LEVEL_CURVE = [
  { band: 'Starter', range: 'L1-2', scope: '1 function · 5-15 lines' },
  { band: 'Core', range: 'L3-5', scope: '2-3 functions · edge checks' },
  { band: 'Advanced', range: 'L6-8', scope: '4-5 parts · multi-file' },
  { band: 'Expert', range: 'L9-12', scope: '6-8 tasks · production rigor' },
];

export default function PromptCreatorSection() {
  return (
    <section
      id="prompt-wizard"
      className="scroll-mt-20 border-b border-white/[0.08] bg-[#090A0F]"
    >
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-xl space-y-2">
            <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#88BDA4]">
              03 // PROMPT WIZARD &amp; CREATOR
            </span>
            <h2 className="text-balance text-2xl font-extrabold tracking-tight text-[#F4F4F5] sm:text-3xl">
              Let any AI design the test. Never the answer.
            </h2>
          </div>

          <p className="max-w-md text-xs leading-relaxed text-zinc-400 sm:text-sm">
            Pick a preset track or custom Other topic. Every level scales scope across behavior, quality, validation, security, and debugging together.
          </p>
        </div>

        <div className="grid grid-cols-1 border-t border-l border-white/[0.08] sm:grid-cols-2 lg:grid-cols-4">
          {LEVEL_CURVE.map((tier) => (
            <div
              key={tier.band}
              className="flex flex-col justify-between gap-3 border-r border-b border-white/[0.08] bg-[#0c0e14] p-5 transition-colors hover:bg-[#11131A]"
            >
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-bold text-[#88BDA4]">{tier.range}</span>
                <span className="text-zinc-400">{tier.band}</span>
              </div>
              <p className="font-mono text-xs text-zinc-200">{tier.scope}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <Link
            href="/prompt"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded font-mono text-xs font-semibold text-[#88BDA4] transition-colors hover:text-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
          >
            <span>Open Prompt Wizard</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
          <Link
            href="/challenges/create"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded font-mono text-xs text-zinc-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
          >
            <span>Challenge Creator</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
