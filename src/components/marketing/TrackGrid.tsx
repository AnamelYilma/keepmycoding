'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { TRACK_DEFINITIONS } from '@/lib/prompts/master-prompt';

type CategoryFilter = 'All' | 'Backend' | 'Frontend' | 'Security' | 'Systems & Architecture';

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'All', label: 'All (10)' },
  { id: 'Backend', label: 'Backend' },
  { id: 'Frontend', label: 'Frontend' },
  { id: 'Security', label: 'Security' },
  { id: 'Systems & Architecture', label: 'Systems' },
];

const TRACK_ROWS = Object.entries(TRACK_DEFINITIONS).map(([num, def]) => ({
  id: Number(num),
  padId: num.padStart(2, '0'),
  ...def,
}));

export default function TrackGrid() {
  const [category, setCategory] = useState<CategoryFilter>('All');

  const visibleTracks =
    category === 'All'
      ? TRACK_ROWS
      : TRACK_ROWS.filter((track) => track.category === category);

  return (
    <section
      id="tracks"
      className="scroll-mt-20 border-b border-white/[0.08] bg-[#090A0F] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 sm:space-y-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-2">
            <span className="block font-mono text-xs uppercase tracking-wider text-[#88BDA4]">
              04 // TEN ENGINEERING TRACKS
            </span>
            <h2 className="text-balance text-2xl font-extrabold tracking-tight text-[#F4F4F5] sm:text-4xl">
              Real production domains, Levels 1 through 12.
            </h2>
            <p className="text-sm leading-relaxed text-zinc-300">
              Every level tests functionality, code quality, input checks, security, and debugging together. Higher levels scale complexity and strictness.
            </p>
          </div>

          {/* Filter Pills */}
          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label="Filter tracks by engineering domain"
          >
            {CATEGORY_TABS.map((tab) => {
              const selected = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setCategory(tab.id)}
                  className={`min-h-[40px] rounded-full px-3.5 py-1.5 font-mono text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] ${
                    selected
                      ? 'bg-[#88BDA4] font-semibold text-[#090A0F]'
                      : 'border border-white/[0.1] bg-[#11131A] text-zinc-300 hover:border-white/[0.22] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Crisp 1px Architectural Matrix */}
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#11131A] lg:grid-cols-2">
          {visibleTracks.map((track) => (
            <div
              key={track.id}
              className="flex flex-col justify-between gap-2.5 border-b border-white/[0.08] p-4 transition-colors hover:bg-[#151822] sm:p-5 lg:odd:border-r"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="font-bold text-[#88BDA4]">TRACK {track.padId}</span>
                  <span className="rounded border border-white/[0.08] bg-[#090A0F] px-2 py-0.5 text-[11px] text-zinc-300">
                    {track.category}
                  </span>
                </div>
                <h3 className="text-base font-bold tracking-tight text-[#F4F4F5]">
                  {track.title}
                </h3>
                <p className="text-xs leading-relaxed text-zinc-300">
                  {track.summary}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1 font-mono text-xs">
                <span className="text-zinc-400">Levels 01 to 12</span>
                <Link
                  href="/challenges"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded px-1 font-semibold text-[#88BDA4] transition-colors hover:text-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
                >
                  <span>Explore Track {track.padId}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
