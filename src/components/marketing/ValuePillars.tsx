import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const STEPS = [
  {
    num: '01',
    title: 'Pick',
    note: '60 drills, custom prompt, or MCP.',
    href: '/challenges',
    cta: 'Library',
  },
  {
    num: '02',
    title: 'Write',
    note: 'Locked specs. Zero AI fill.',
    href: '/prompt',
    cta: 'Prompt Wizard',
  },
  {
    num: '03',
    title: 'Pass',
    note: 'Judge unlocks the reference.',
    href: '/settings/agents',
    cta: 'MCP Agents',
  },
];

export default function ValuePillars() {
  return (
    <section
      id="how"
      className="scroll-mt-20 border-b border-white/[0.08] bg-[#090A0F]"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-6 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
          <span className="text-[#88BDA4]">01 // THE LOOP</span>
          <span>PRIVATE INVITES · ZERO AUTOCOMPLETE</span>
        </div>

        <div className="grid grid-cols-1 divide-y divide-white/[0.08] border border-white/[0.08] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="flex flex-col justify-between gap-6 bg-[#0c0e14] p-6 transition-colors hover:bg-[#11131A]"
            >
              <div className="space-y-3">
                <span className="block font-mono text-xs font-bold text-[#88BDA4]">
                  {step.num}
                </span>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#F4F4F5]">
                  {step.title}
                </h2>
                <p className="text-sm text-zinc-400">{step.note}</p>
              </div>

              <Link
                href={step.href}
                className="inline-flex min-h-[36px] items-center gap-1.5 self-start rounded font-mono text-xs font-semibold text-[#88BDA4] transition-colors hover:text-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
              >
                <span>{step.cta}</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
