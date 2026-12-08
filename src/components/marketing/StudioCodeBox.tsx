'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, CheckCircle2, FileCode, Lock, RotateCcw } from 'lucide-react';

interface CodeDrill {
  id: string;
  studioId: string;
  lang: string;
  file: string;
  readonly: string;
  header: string;
  footer: string;
  brokenLine: string;
  fixedGuard: string;
  fixedLogic: string;
  tests: { name: string; passOnFixOnly: boolean }[];
}

const CODE_DRILLS: CodeDrill[] = [
  {
    id: 'ts',
    studioId: 'ts-l1-expiry-guard',
    lang: 'TypeScript',
    file: 'src/solution.ts',
    readonly: 'src/types.ts',
    header: 'export function isTokenExpired(exp: number, now: number, skew = 0): boolean {',
    footer: '}',
    brokenLine: '  return exp >= now;',
    fixedGuard: '  if (!Number.isFinite(exp) || exp <= 0) return true;',
    fixedLogic: '  return exp <= now - Math.max(0, skew);',
    tests: [
      { name: 'Expired timestamp (1000 <= 1500)', passOnFixOnly: true },
      { name: 'Clock-skew tolerance (1490, skew 30)', passOnFixOnly: true },
      { name: 'Zero or NaN epoch rejected', passOnFixOnly: true },
    ],
  },
  {
    id: 'py',
    studioId: 'py-l1-input-sanitizer',
    lang: 'Python',
    file: 'solution.py',
    readonly: 'tests/spec.py',
    header: 'def slugify(text: str) -> str:',
    footer: '',
    brokenLine: '  return text',
    fixedGuard: "  cleaned = re.sub(r'[^a-z0-9\\s_-]', '', text.lower().strip())",
    fixedLogic: "  return re.sub(r'[\\s_]+', '-', cleaned).strip('-')",
    tests: [
      { name: 'Punctuation stripped ("What\'s New!")', passOnFixOnly: true },
      { name: 'Spaces collapsed ("Clean   Code")', passOnFixOnly: true },
      { name: 'Boundary hyphens trimmed ("---Keep---")', passOnFixOnly: true },
    ],
  },
  {
    id: 'go',
    studioId: 'go-l3-bearer-auth',
    lang: 'Go',
    file: 'solution.go',
    readonly: 'types.go',
    header: 'func ParseBearerToken(header string) AuthResult {',
    footer: '}',
    brokenLine: '  return AuthResult{Valid: false, Error: "missing_header"}',
    fixedGuard: '  if !strings.HasPrefix(strings.ToLower(t), "bearer ") { return invalidScheme() }',
    fixedLogic: '  tok := strings.TrimSpace(t[7:])\n  if tok == "" { return missingToken() }\n  return AuthResult{Valid: true, Token: tok}',
    tests: [
      { name: 'Case-insensitive "bearer" prefix accepted', passOnFixOnly: true },
      { name: 'Non-Bearer scheme returns invalid_scheme', passOnFixOnly: true },
      { name: 'Blank token returns missing_token', passOnFixOnly: true },
    ],
  },
  {
    id: 'rust',
    studioId: 'rust-l4-timing-safe-compare',
    lang: 'Rust',
    file: 'src/solution.rs',
    readonly: 'tests/timing.rs',
    header: 'pub fn timing_safe_equal(a: &str, b: &str) -> bool {',
    footer: '}',
    brokenLine: '  a == b',
    fixedGuard: '  let mut mismatch = if a.len() == b.len() { 0u8 } else { 1u8 };',
    fixedLogic: '  for i in 0..a.len().max(b.len()) { mismatch |= byte(a, i) ^ byte(b, i); }\n  mismatch == 0',
    tests: [
      { name: 'Identical secrets return true', passOnFixOnly: true },
      { name: 'Length mismatch runs full loop', passOnFixOnly: true },
      { name: 'Tail difference caught via XOR fold', passOnFixOnly: true },
    ],
  },
];

export default function StudioCodeBox() {
  const [drillId, setDrillId] = useState('ts');
  const [appliedFix, setAppliedFix] = useState(false);

  const drill = CODE_DRILLS.find((d) => d.id === drillId) ?? CODE_DRILLS[0];
  const passedCount = appliedFix ? drill.tests.length : 0;

  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-[#88BDA4]/40 bg-[#141b29] shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
      {/* Window chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.12] bg-[#1a2234] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="flex items-center gap-1.5 font-mono text-xs text-zinc-100">
            <FileCode size={13} className="text-[#88BDA4]" aria-hidden="true" />
            <span>{drill.file}</span>
          </div>
          <span className="hidden items-center gap-1 rounded border border-white/[0.14] bg-[#101622] px-2 py-0.5 font-mono text-[10px] text-zinc-300 sm:inline-flex">
            <Lock size={10} className="text-amber-300" aria-hidden="true" />
            <span>{drill.readonly}</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex flex-wrap gap-1" role="tablist" aria-label="Preview code language">
            {CODE_DRILLS.map((item) => {
              const selected = item.id === drill.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setDrillId(item.id);
                    setAppliedFix(false);
                  }}
                  className={`min-h-[34px] rounded-md px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] ${
                    selected
                      ? 'bg-[#88BDA4] font-semibold text-[#090A0F]'
                      : 'border border-white/[0.12] bg-[#101622] text-zinc-200 hover:border-[#88BDA4]/40'
                  }`}
                >
                  {item.lang}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setAppliedFix(false)}
            aria-label="Reset code preview"
            className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md border border-white/[0.12] bg-[#101622] text-zinc-300 transition-colors hover:border-[#88BDA4]/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
          >
            <RotateCcw size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Code + Judge grid */}
      <div className="grid grid-cols-1 divide-y divide-white/[0.1] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Syntax-highlighted code pane */}
        <div className="flex flex-col justify-between bg-[#0c111b] p-4 sm:p-5 lg:col-span-7">
          <pre className="overflow-x-auto font-mono text-xs leading-relaxed">
            <code>
              <span className="text-[#F4F4F5]">{drill.header}</span>
              {'\n'}
              {appliedFix ? (
                <>
                  <span className="text-emerald-300">{drill.fixedGuard}</span>
                  {'\n'}
                  <span className="text-[#88BDA4]">{drill.fixedLogic}</span>
                </>
              ) : (
                <>
                  <span className="text-amber-300">  {/* TODO: Handle boundary and invalid inputs */}</span>
                  {'\n'}
                  <span className="text-rose-300">{drill.brokenLine}</span>
                </>
              )}
              {drill.footer ? `\n` : ''}
              {drill.footer ? <span className="text-[#F4F4F5]">{drill.footer}</span> : null}
            </code>
          </pre>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.1] pt-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAppliedFix(false)}
                className={`min-h-[38px] rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] ${
                  !appliedFix
                    ? 'border border-rose-400/60 bg-rose-950/50 font-semibold text-rose-200'
                    : 'border border-white/[0.12] bg-[#141b29] text-zinc-300 hover:text-white'
                }`}
              >
                Starter Bug
              </button>
              <button
                type="button"
                onClick={() => setAppliedFix(true)}
                className={`min-h-[38px] rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] ${
                  appliedFix
                    ? 'bg-[#88BDA4] font-semibold text-[#090A0F]'
                    : 'border border-[#88BDA4]/45 bg-[#12241f] font-semibold text-[#88BDA4] hover:bg-[#163029]'
                }`}
              >
                Show Hand-Written Fix
              </button>
            </div>

            <Link
              href={`/studio?builtin=${drill.studioId}`}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded font-mono text-xs font-semibold text-[#88BDA4] transition-colors hover:text-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
            >
              <span>Solve in Studio</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Live Judge Status */}
        <div className="flex flex-col justify-between gap-4 bg-[#121825] p-4 sm:p-5 lg:col-span-5">
          <div
            aria-live="polite"
            className={`rounded-xl border p-3.5 ${
              appliedFix
                ? 'border-emerald-400/45 bg-emerald-950/35 text-emerald-200'
                : 'border-rose-400/45 bg-rose-950/35 text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2 font-mono text-xs font-bold tabular-nums">
              {appliedFix ? (
                <CheckCircle2 size={15} className="shrink-0 text-emerald-400" aria-hidden="true" />
              ) : (
                <AlertCircle size={15} className="shrink-0 text-rose-400" aria-hidden="true" />
              )}
              <span>
                {appliedFix
                  ? `PASS (${passedCount}/${drill.tests.length} Tests)`
                  : `FAIL (0/${drill.tests.length} Tests)`}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-200">
              {appliedFix
                ? 'Reference solution unlocked. Edge cases and validation pass.'
                : 'Starter stub fails boundary checks. Toggle fix or open Studio.'}
            </p>
          </div>

          <div className="space-y-2">
            {drill.tests.map((test) => (
              <div
                key={test.name}
                className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.1] bg-[#0b1019] px-3 py-2 font-mono text-[11px]"
              >
                <span className="truncate text-zinc-200">{test.name}</span>
                <span className={appliedFix ? 'shrink-0 font-bold text-emerald-400' : 'shrink-0 font-bold text-rose-400'}>
                  {appliedFix ? 'PASS' : 'FAIL'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
