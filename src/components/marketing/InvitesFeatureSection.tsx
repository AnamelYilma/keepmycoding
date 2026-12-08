import Link from 'next/link';
import { ArrowRight, Globe, Lock, Timer } from 'lucide-react';

const VISIBILITY_MODES = [
  {
    icon: Timer,
    title: 'Temporary',
    note: 'Single practice session, discarded after.',
    featured: false,
  },
  {
    icon: Lock,
    title: 'Private + Invite',
    note: 'Share /join/[token] links with your team.',
    featured: true,
  },
  {
    icon: Globe,
    title: 'Public Library',
    note: 'Published to the KeepCoding catalog.',
    featured: false,
  },
];

export default function InvitesFeatureSection() {
  return (
    <section
      id="invites"
      className="scroll-mt-20 border-b border-white/[0.14] bg-[#141a28]"
    >
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="space-y-2">
            <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#88BDA4]">
              05 // VISIBILITY &amp; INVITES
            </span>
            <h2 className="text-balance text-2xl font-extrabold tracking-tight text-[#F4F4F5] sm:text-3xl">
              Share drills without reading anyone&apos;s code.
            </h2>
          </div>

          <p className="max-w-md text-xs leading-relaxed text-zinc-200 sm:text-sm">
            Creators track starts and completions from activity records, while each solver&apos;s code stays strictly private.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {VISIBILITY_MODES.map((mode) => {
            const Icon = mode.icon;
            return (
              <div
                key={mode.title}
                className={`flex items-start gap-3.5 rounded-xl border p-5 transition-colors ${
                  mode.featured
                    ? 'border-[#88BDA4]/55 bg-[#11241f]'
                    : 'border-white/[0.14] bg-[#1a2234] hover:border-white/[0.26]'
                }`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#88BDA4]/40 bg-[#0d141c] text-[#88BDA4]">
                  <Icon size={15} aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#F4F4F5]">{mode.title}</h3>
                  <p className="text-xs text-zinc-200">{mode.note}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-1">
          <Link
            href="/challenges/create"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded font-mono text-xs font-semibold text-[#88BDA4] transition-colors hover:text-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
          >
            <span>Create or Invite</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
