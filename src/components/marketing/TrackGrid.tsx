'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { TRACK_DEFINITIONS } from '@/lib/prompts/master-prompt';

type CategoryFilter = 'All' | 'Backend' | 'Frontend' | 'Security' | 'Systems & Architecture';

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'All', label: 'All' },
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

const LANGUAGES = ['TypeScript', 'Go', 'Python', 'PHP', 'Rust'];

export default function TrackGrid() {
  const [category, setCategory] = useState<CategoryFilter>('All');

  const visibleTracks =
    category === 'All'
      ? TRACK_ROWS
      : TRACK_ROWS.filter((track) => track.category === category);

  return (
    <section
      id="tracks"
      className="scroll-mt-20 border-b border-white/[0.08] bg-[#090A0F]"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="space-y-1.5">
            <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#88BDA4]">
              02 // 10 TRACKS · LEVELS 1 TO 12
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#F4F4F5] sm:text-3xl">
              Production curriculum.
            </h2>
          </div>

          <div className="flex flex-col items-start gap-2 lg:items-end">
            <div
              className="flex flex-wrap gap-1.5"
              role="tablist"
              aria-label="Filter tracks by domain"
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
                    className={`min-h-[38px] rounded-full px-3.5 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] ${
                      selected
                        ? 'bg-[#88BDA4] font-semibold text-[#090A0F]'
                        : 'border border-white/[0.1] bg-[#0c0e14] text-zinc-300 hover:border-white/[0.24] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <span
              aria-live="polite"
              className="font-mono text-[11px] text-zinc-400 tabular-nums"
            >
              Showing {visibleTracks.length} of 10 tracks
            </span>
          </div>
        </div>

        {/* Minimalist single-line hairline track ledger */}
        <div className="grid grid-cols-1 border-t border-l border-white/[0.08] lg:grid-cols-2">
          {visibleTracks.map((track) => (
            <Link
              key={track.id}
              href={`/studio?track=${track.id}`}
              className="group flex min-h-[56px] items-center justify-between gap-3 border-r border-b border-white/[0.08] bg-[#0b0d13] px-4 py-3.5 transition-colors hover:bg-[#12151e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#88BDA4]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="shrink-0 font-mono text-xs font-bold text-[#88BDA4]">
                  {track.padId}
                </span>
                <span className="truncate text-sm font-medium text-[#F4F4F5] group-hover:text-white">
                  {track.title}
                </span>
              </div>
              <ArrowRight
                size={14}
                className="shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#88BDA4]"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>

        {/* Quiet 1-line capability footer inside curriculum */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
          <span>{LANGUAGES.join(' · ')}</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/challenges/create"
              className="text-zinc-300 transition-colors hover:text-[#88BDA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
            >
              Custom Creator + Invites
            </Link>
            <Link
              href="/settings/agents"
              className="text-[#88BDA4] transition-colors hover:text-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
            >
              MCP /api/mcp
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
