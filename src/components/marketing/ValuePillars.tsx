import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const STEPS = [
  {
    num: '01',
    title: 'Pick',
    note: '60 drills, custom prompt, or MCP.',
    href: '/challenges',
    cta: 'Library',
    featured: false,
  },
  {
    num: '02',
    title: 'Write',
    note: 'Locked specs. Zero AI fill.',
    href: '/prompt',
    cta: 'Prompt Wizard',
    featured: true,
  },
  {
    num: '03',
    title: 'Pass',
    note: 'Judge unlocks the reference.',
    href: '/settings/agents',
    cta: 'MCP Agents',
    featured: false,
  },
];

export default function ValuePillars() {
  return (
    <section
      id="how"
      className="scroll-mt-20 border-b border-white/[0.14] bg-[#121722]"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-300">
          <span className="text-[#88BDA4]">01 // THE LOOP</span>
          <span>PRIVATE INVITES · ZERO AUTOCOMPLETE</span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className={`flex flex-col justify-between gap-6 rounded-xl border p-6 transition-colors ${
                step.featured
                  ? 'border-[#88BDA4]/55 bg-[#11241f]'
                  : 'border-white/[0.14] bg-[#181f2e] hover:border-white/[0.26]'
              }`}
            >
              <div className="space-y-3">
                <span className="inline-block rounded border border-[#88BDA4]/35 bg-[#0d141c] px-2 py-0.5 font-mono text-xs font-bold text-[#88BDA4]">
                  {step.num}
                </span>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#F4F4F5]">
                  {step.title}
                </h2>
                <p className="text-sm text-zinc-200">{step.note}</p>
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
