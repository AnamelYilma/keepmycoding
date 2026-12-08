import Link from 'next/link';
import { ArrowRight, Code2, Lock, ShieldCheck, CheckCircle2 } from 'lucide-react';

const STUDIO_SPECS = [
  {
    icon: Lock,
    title: 'Locked Contracts',
    note: 'Types and test fixtures stay read-only.',
  },
  {
    icon: Code2,
    title: 'Zero Autocomplete',
    note: 'No AI ghost text inside the editor.',
  },
  {
    icon: ShieldCheck,
    title: 'Server Judge',
    note: 'Checks behavior, validation, and edge cases.',
  },
  {
    icon: CheckCircle2,
    title: 'Hidden Reference',
    note: 'Author solution unlocks only on pass.',
  },
];

export default function StudioFeatureSection() {
  return (
    <section
      id="studio"
      className="scroll-mt-20 border-b border-white/[0.08] bg-[#090A0F]"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="space-y-4 lg:col-span-5">
          <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#88BDA4]">
            02 // ISOLATED STUDIO
          </span>
          <h2 className="text-balance text-2xl font-extrabold tracking-tight text-[#F4F4F5] sm:text-3xl">
            Read-only context. Hand-written code.
          </h2>
          <p className="text-sm leading-relaxed text-zinc-400">
            Every challenge separates locked system files from the solution files you edit yourself.
          </p>
          <div className="pt-1">
            <Link
              href="/studio?builtin=ts-l1-expiry-guard"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded font-mono text-xs font-semibold text-[#88BDA4] transition-colors hover:text-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
            >
              <span>Open Studio Sample</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 border-t border-l border-white/[0.08] sm:grid-cols-2 lg:col-span-7">
          {STUDIO_SPECS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col justify-between gap-3 border-r border-b border-white/[0.08] bg-[#0c0e14] p-5 transition-colors hover:bg-[#11131A]"
              >
                <Icon size={16} className="text-[#88BDA4]" aria-hidden="true" />
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#F4F4F5]">{item.title}</h3>
                  <p className="text-xs leading-relaxed text-zinc-400">{item.note}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
