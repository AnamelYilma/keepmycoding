'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Code2,
  FileCode,
  Lock,
  Play,
  RotateCcw,
} from 'lucide-react';

interface ChoiceOption {
  id: string;
  label: string;
  code: string;
}

interface AssertionSpec {
  id: string;
  label: string;
  inputPreview: string;
  expectedPreview: string;
  passWhen: (guardId: string, logicId: string) => boolean;
}

interface DrillDefinition {
  id: string;
  studioId: string;
  language: string;
  shortLang: string;
  trackLabel: string;
  title: string;
  goal: string;
  fileName: string;
  readonlyFile: string;
  signatureStart: string;
  signatureEnd: string;
  guardLabel: string;
  guardOptions: ChoiceOption[];
  logicLabel: string;
  logicOptions: ChoiceOption[];
  assertions: AssertionSpec[];
  failureHint: (guardId: string, logicId: string) => string;
}

const DRILLS: DrillDefinition[] = [
  {
    id: 'ts',
    studioId: 'ts-l1-expiry-guard',
    language: 'TypeScript',
    shortLang: 'TS',
    trackLabel: 'Track 01 · Level 01',
    title: 'Token Expiration Timestamp Guard',
    goal: 'Reject non-positive or non-finite timestamps, apply clockSkewSec tolerance, and treat exact equality as expired.',
    fileName: 'src/solution.ts',
    readonlyFile: 'src/types.ts',
    signatureStart: 'export function isTokenExpired(\n  tokenExpSec: number,\n  nowSec: number,\n  clockSkewSec = 0\n): boolean {',
    signatureEnd: '}',
    guardLabel: '1. Input Guard',
    guardOptions: [
      { id: 'none', label: 'Skip guard', code: '  // No check for 0, negative, or NaN' },
      { id: 'positive', label: 'Validate positive finite', code: '  if (!Number.isFinite(tokenExpSec) || tokenExpSec <= 0) return true;' },
    ],
    logicLabel: '2. Cutoff Comparison',
    logicOptions: [
      { id: 'buggy-gt', label: 'exp >= now', code: '  return tokenExpSec >= nowSec;' },
      { id: 'no-skew', label: 'exp <= now (no skew)', code: '  return tokenExpSec <= nowSec;' },
      { id: 'skew-lte', label: 'exp <= now - skew', code: '  const cutoff = nowSec - Math.max(0, clockSkewSec);\n  return tokenExpSec <= cutoff;' },
    ],
    assertions: [
      {
        id: 'ts-past',
        label: 'Expired token',
        inputPreview: 'exp: 1000, now: 1500, skew: 0',
        expectedPreview: 'true',
        passWhen: (_g, l) => l === 'no-skew' || l === 'skew-lte',
      },
      {
        id: 'ts-skew',
        label: 'Within 30s clock skew',
        inputPreview: 'exp: 1490, now: 1500, skew: 30',
        expectedPreview: 'false',
        passWhen: (_g, l) => l === 'skew-lte',
      },
      {
        id: 'ts-invalid',
        label: 'Missing or zero epoch',
        inputPreview: 'exp: 0, now: 1500, skew: 0',
        expectedPreview: 'true (rejected)',
        passWhen: (g) => g === 'positive',
      },
    ],
    failureHint: (g, l) => {
      if (g !== 'positive') return 'Add finite positive check so 0 or NaN timestamps cannot bypass expiration.';
      if (l === 'buggy-gt') return 'Comparison is inverted: future tokens fail while expired tokens pass.';
      if (l === 'no-skew') return 'Subtract Math.max(0, clockSkewSec) from nowSec before comparing.';
      return 'Valid: invalid timestamps reject early and clock-skew tolerance protects active sessions.';
    },
  },
  {
    id: 'py',
    studioId: 'py-l1-input-sanitizer',
    language: 'Python',
    shortLang: 'Py',
    trackLabel: 'Track 05 · Level 01',
    title: 'Input Sanitizer & URL Slugifier',
    goal: 'Lowercase raw text, strip punctuation, collapse repeated whitespace into single hyphens, and trim edge hyphens.',
    fileName: 'solution.py',
    readonlyFile: 'tests/spec.py',
    signatureStart: 'import re\n\ndef slugify(text: str) -> str:\n  cleaned = text.lower().strip()',
    signatureEnd: '',
    guardLabel: '1. Punctuation Strip',
    guardOptions: [
      { id: 'raw', label: 'Keep raw chars', code: '  # Punctuation left untouched' },
      { id: 'strip', label: 'Strip non-alnum', code: "  cleaned = re.sub(r'[^a-z0-9\\s_-]', '', cleaned)" },
    ],
    logicLabel: '2. Hyphen Collapse',
    logicOptions: [
      { id: 'replace-only', label: 'Naive replace', code: "  return cleaned.replace(' ', '-')" },
      { id: 'collapse', label: 'Collapse & trim -', code: "  cleaned = re.sub(r'[\\s_]+', '-', cleaned)\n  return cleaned.strip('-')" },
    ],
    assertions: [
      {
        id: 'py-basic',
        label: 'Standard spacing',
        inputPreview: '"Hello World"',
        expectedPreview: '"hello-world"',
        passWhen: (_g, l) => l === 'replace-only' || l === 'collapse',
      },
      {
        id: 'py-punct',
        label: 'Punctuation stripped',
        inputPreview: '"What\'s New in 2026!?"',
        expectedPreview: '"whats-new-in-2026"',
        passWhen: (g, l) => g === 'strip' && (l === 'replace-only' || l === 'collapse'),
      },
      {
        id: 'py-multi',
        label: 'Multi-space & dashes',
        inputPreview: '"---Keep   Coding---"',
        expectedPreview: '"keep-coding"',
        passWhen: (_g, l) => l === 'collapse',
      },
    ],
    failureHint: (g, l) => {
      if (g !== 'strip') return 'Strip punctuation with [^a-z0-9\\s_-] before joining words.';
      if (l !== 'collapse') return 'Collapse [\\s_]+ runs to a single hyphen and strip boundary hyphens.';
      return 'Valid: punctuation, repeated spaces, and boundary dashes normalize cleanly.';
    },
  },
  {
    id: 'go',
    studioId: 'go-l3-bearer-auth',
    language: 'Go',
    shortLang: 'Go',
    trackLabel: 'Track 01 · Level 03',
    title: 'HTTP Bearer Token Parser',
    goal: 'Match the "Bearer " prefix case-insensitively, trim whitespace, and distinguish invalid schemes from empty tokens.',
    fileName: 'solution.go',
    readonlyFile: 'types.go',
    signatureStart: 'func ParseBearerToken(header string) AuthResult {\n  trimmed := strings.TrimSpace(header)\n  if trimmed == "" { return AuthResult{Error: "missing_header"} }',
    signatureEnd: '}',
    guardLabel: '1. Scheme Check',
    guardOptions: [
      { id: 'exact', label: 'Exact "Bearer "', code: '  if !strings.HasPrefix(trimmed, "Bearer ") {\n    return AuthResult{Error: "invalid_scheme"}\n  }' },
      { id: 'nocase', label: 'Case-insensitive', code: '  if !strings.HasPrefix(strings.ToLower(trimmed), "bearer ") {\n    return AuthResult{Error: "invalid_scheme"}\n  }' },
    ],
    logicLabel: '2. Token Extraction',
    logicOptions: [
      { id: 'raw-slice', label: 'Slice without check', code: '  return AuthResult{Valid: true, Token: trimmed[7:]}' },
      { id: 'trim-check', label: 'Trim & reject empty', code: '  tok := strings.TrimSpace(trimmed[7:])\n  if tok == "" { return AuthResult{Error: "missing_token"} }\n  return AuthResult{Valid: true, Token: tok}' },
    ],
    assertions: [
      {
        id: 'go-valid',
        label: 'Lowercase bearer header',
        inputPreview: '"bearer jwt_92a"',
        expectedPreview: 'Valid: true, Token: "jwt_92a"',
        passWhen: (g) => g === 'nocase',
      },
      {
        id: 'go-basic',
        label: 'Non-Bearer scheme',
        inputPreview: '"Basic dXNlcjpwYXNz"',
        expectedPreview: 'Error: "invalid_scheme"',
        passWhen: () => true,
      },
      {
        id: 'go-empty',
        label: 'Bearer with spaces only',
        inputPreview: '"Bearer    "',
        expectedPreview: 'Error: "missing_token"',
        passWhen: (_g, l) => l === 'trim-check',
      },
    ],
    failureHint: (g, l) => {
      if (g !== 'nocase') return 'HTTP auth schemes are case-insensitive; lowercase before checking "bearer ".';
      if (l !== 'trim-check') return 'Trim the token slice and return "missing_token" when empty.';
      return 'Valid: lowercase schemes pass and blank tokens fail cleanly.';
    },
  },
  {
    id: 'rust',
    studioId: 'rust-l4-timing-safe-compare',
    language: 'Rust',
    shortLang: 'Rs',
    trackLabel: 'Track 07 · Level 04',
    title: 'Constant-Time Secret Compare',
    goal: 'Compare two secrets without short-circuiting on length or first mismatch so execution timing reveals nothing.',
    fileName: 'src/solution.rs',
    readonlyFile: 'tests/timing.rs',
    signatureStart: 'pub fn timing_safe_equal(a: &str, b: &str) -> bool {\n  let (ba, bb) = (a.as_bytes(), b.as_bytes());',
    signatureEnd: '}',
    guardLabel: '1. Length Mismatch Bit',
    guardOptions: [
      { id: 'early-len', label: 'Early return on len', code: '  if ba.len() != bb.len() { return false; }' },
      { id: 'acc-len', label: 'Track in mismatch bit', code: '  let mut mismatch = if ba.len() == bb.len() { 0u8 } else { 1u8 };' },
    ],
    logicLabel: '2. Byte Loop',
    logicOptions: [
      { id: 'short-eq', label: 'Short-circuit ==', code: '  return a == b;' },
      { id: 'xor-fold', label: 'XOR across max_len', code: '  for i in 0..ba.len().max(bb.len()) {\n    mismatch |= ba.get(i).copied().unwrap_or(0) ^ bb.get(i).copied().unwrap_or(0);\n  }\n  mismatch == 0' },
    ],
    assertions: [
      {
        id: 'rs-match',
        label: 'Identical secret',
        inputPreview: '"sec-123", "sec-123"',
        expectedPreview: 'true (constant loop)',
        passWhen: (g, l) => g === 'acc-len' && l === 'xor-fold',
      },
      {
        id: 'rs-diff-len',
        label: 'Different length (no early exit)',
        inputPreview: '"sec", "sec-longer"',
        expectedPreview: 'false (full max_len)',
        passWhen: (g, l) => g === 'acc-len' && l === 'xor-fold',
      },
      {
        id: 'rs-tail',
        label: 'Last-byte mismatch',
        inputPreview: '"sec-123", "sec-999"',
        expectedPreview: 'false (XOR non-zero)',
        passWhen: (_g, l) => l === 'xor-fold',
      },
    ],
    failureHint: (g, l) => {
      if (g !== 'acc-len') return 'Avoid early return on length mismatch; record it in the mismatch accumulator.';
      if (l !== 'xor-fold') return 'Standard == short-circuits on the first mismatch; accumulate XOR over max_len.';
      return 'Valid: all byte indices execute regardless of where mismatch occurs.';
    },
  },
  {
    id: 'php',
    studioId: 'php-l3-pagination-bounds',
    language: 'PHP',
    shortLang: 'PHP',
    trackLabel: 'Track 06 · Level 03',
    title: 'API Pagination Bounds Clamp',
    goal: 'Default invalid query inputs, clamp page >= 1 and limit within [1, 100], and compute zero-based SQL offset.',
    fileName: 'src/solution.php',
    readonlyFile: 'config/limits.php',
    signatureStart: 'function parsePagination(mixed $rawPage = null, mixed $rawLimit = null): array {',
    signatureEnd: '}',
    guardLabel: '1. Bounds Clamping',
    guardOptions: [
      { id: 'cast-only', label: 'Cast without clamp', code: '  $page = (int) ($rawPage ?? 1);\n  $limit = (int) ($rawLimit ?? 20);' },
      { id: 'clamp', label: 'Validate & clamp [1, 100]', code: '  $page = max(1, is_numeric($rawPage) ? (int) $rawPage : 1);\n  $limit = min(100, max(1, is_numeric($rawLimit) ? (int) $rawLimit : 20));' },
    ],
    logicLabel: '2. SQL Offset',
    logicOptions: [
      { id: 'one-based', label: '$page * $limit', code: '  return [\'page\' => $page, \'limit\' => $limit, \'offset\' => $page * $limit];' },
      { id: 'zero-based', label: '($page - 1) * $limit', code: '  return [\'page\' => $page, \'limit\' => $limit, \'offset\' => ($page - 1) * $limit];' },
    ],
    assertions: [
      {
        id: 'php-p2',
        label: 'Page 2 offset check',
        inputPreview: 'page: 2, limit: 25',
        expectedPreview: 'offset: 25',
        passWhen: (_g, l) => l === 'zero-based',
      },
      {
        id: 'php-abuse',
        label: 'Negative page & huge limit',
        inputPreview: 'page: -1, limit: 500',
        expectedPreview: 'page: 1, limit: 100, offset: 0',
        passWhen: (g, l) => g === 'clamp' && l === 'zero-based',
      },
      {
        id: 'php-invalid',
        label: 'Non-numeric query param',
        inputPreview: 'page: "bad", limit: null',
        expectedPreview: 'page: 1, limit: 20, offset: 0',
        passWhen: (g, l) => g === 'clamp' && l === 'zero-based',
      },
    ],
    failureHint: (g, l) => {
      if (g !== 'clamp') return 'Validate numeric inputs and clamp page >= 1 and limit to [1, 100].';
      if (l !== 'zero-based') return 'Page 1 starts at SQL offset 0: compute ($page - 1) * $limit.';
      return 'Valid: hostile limits are clamped and SQL offset starts at zero.';
    },
  },
];

export default function InteractiveHeroWorkbench() {
  const [selectedDrillId, setSelectedDrillId] = useState<string>('ts');
  const [selections, setSelections] = useState<Record<string, { guard: string; logic: string }>>(() =>
    Object.fromEntries(
      DRILLS.map((d) => [d.id, { guard: d.guardOptions[0].id, logic: d.logicOptions[0].id }])
    )
  );
  const [mobilePanel, setMobilePanel] = useState<'spec' | 'code' | 'judge'>('code');

  const drill = DRILLS.find((d) => d.id === selectedDrillId) ?? DRILLS[0];
  const current = selections[drill.id];
  const activeGuard = drill.guardOptions.find((g) => g.id === current.guard) ?? drill.guardOptions[0];
  const activeLogic = drill.logicOptions.find((l) => l.id === current.logic) ?? drill.logicOptions[0];

  const results = drill.assertions.map((tc) => ({
    ...tc,
    passed: tc.passWhen(current.guard, current.logic),
  }));
  const passedCount = results.filter((r) => r.passed).length;
  const allPassed = passedCount === results.length;
  const hint = drill.failureHint(current.guard, current.logic);

  const handleSelectOption = (kind: 'guard' | 'logic', optionId: string) => {
    setSelections((prev) => ({
      ...prev,
      [drill.id]: {
        ...prev[drill.id],
        [kind]: optionId,
      },
    }));
  };

  const handleApplySolution = () => {
    setSelections((prev) => ({
      ...prev,
      [drill.id]: {
        guard: drill.guardOptions[drill.guardOptions.length - 1].id,
        logic: drill.logicOptions[drill.logicOptions.length - 1].id,
      },
    }));
  };

  const handleReset = () => {
    setSelections((prev) => ({
      ...prev,
      [drill.id]: {
        guard: drill.guardOptions[0].id,
        logic: drill.logicOptions[0].id,
      },
    }));
  };

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0d0f16] shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
      {/* Top Instrument Bar */}
      <div className="flex flex-col gap-2.5 border-b border-white/[0.08] bg-[#131620] px-4 py-2.5 lg:flex-row lg:items-center lg:justify-between lg:py-3">
        <div className="flex min-w-0 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <Code2 size={15} className="shrink-0 text-[#88BDA4]" aria-hidden="true" />
            <span className="shrink-0 font-mono text-xs font-semibold text-[#F4F4F5]">
              {drill.trackLabel}
            </span>
            <span className="hidden text-zinc-400 sm:inline">/</span>
            <span className="hidden truncate text-xs text-zinc-300 sm:inline">
              {drill.title}
            </span>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-[#090A0F] p-1.5 text-zinc-300 transition-colors hover:border-[#88BDA4]/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] lg:hidden"
            title="Reset drill"
            aria-label="Reset drill"
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
        </div>

        {/* 5-Language Switcher + Desktop Reset */}
        <div className="flex items-center justify-between gap-2">
          <div
            className="flex flex-1 items-center gap-1.5 overflow-x-auto pb-0.5 lg:flex-initial lg:pb-0"
            role="tablist"
            aria-label="Select challenge language"
          >
            {DRILLS.map((item) => {
              const selected = item.id === drill.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedDrillId(item.id)}
                  className={`min-h-[36px] shrink-0 rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] ${
                    selected
                      ? 'bg-[#88BDA4] text-[#090A0F] font-semibold'
                      : 'border border-white/[0.08] bg-[#090A0F] text-zinc-300 hover:border-white/[0.2] hover:text-white'
                  }`}
                >
                  <span className="sm:hidden">{item.shortLang}</span>
                  <span className="hidden sm:inline">{item.language}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="hidden min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-[#090A0F] p-1.5 text-zinc-300 transition-colors hover:border-[#88BDA4]/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] lg:flex"
            title="Reset drill"
            aria-label="Reset drill"
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mobile & Compact Tab Switcher (< 1024px) */}
      <div className="grid grid-cols-3 border-b border-white/[0.08] bg-[#10131c] lg:hidden">
        {(
          [
            { id: 'spec', label: '1. Spec' },
            { id: 'code', label: '2. Code' },
            { id: 'judge', label: `3. Judge (${passedCount}/${results.length})` },
          ] as const
        ).map((tab) => {
          const active = mobilePanel === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobilePanel(tab.id)}
              className={`min-h-[44px] border-b-2 px-2 py-2 font-mono text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#88BDA4] ${
                active
                  ? 'border-[#88BDA4] bg-[#161a26] text-[#88BDA4]'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 3-Lane Panoramic Body on Desktop (lg+), Single Active Panel on Mobile/Compact */}
      <div className="grid grid-cols-1 divide-y divide-white/[0.08] bg-[#090A0F] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Lane 1: Contract & Test Cases */}
        <div
          className={`flex-col justify-between bg-[#10131c]/70 p-4 sm:p-5 lg:col-span-4 lg:flex ${
            mobilePanel === 'spec' ? 'flex' : 'hidden'
          }`}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                01. Contract
              </span>
              <span className="rounded border border-white/[0.08] bg-[#161a26] px-2 py-0.5 font-mono text-[11px] text-[#88BDA4]">
                {drill.language}
              </span>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-sm font-bold text-[#F4F4F5]">{drill.title}</h2>
              <p className="text-xs leading-relaxed text-zinc-300">{drill.goal}</p>
            </div>

            <div className="space-y-2 border-t border-white/[0.08] pt-3">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                Acceptance Cases
              </span>
              <div className="space-y-1.5 font-mono text-[11px]">
                {drill.assertions.map((tc) => (
                  <div
                    key={tc.id}
                    className="rounded-lg border border-white/[0.07] bg-[#090A0F] px-3 py-2"
                  >
                    <div className="text-zinc-300">{tc.inputPreview}</div>
                    <div className="mt-0.5 text-[#88BDA4]">=&gt; {tc.expectedPreview}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-[11px] text-zinc-400">
            <span className="flex items-center gap-1.5">
              <Lock size={12} aria-hidden="true" />
              <span>{drill.readonlyFile}</span>
            </span>
            <span>READ-ONLY</span>
          </div>
        </div>

        {/* Lane 2: Hand-Written Interactive Logic */}
        <div
          className={`flex-col justify-between bg-[#090A0F] lg:col-span-5 lg:flex ${
            mobilePanel === 'code' ? 'flex' : 'hidden'
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#11141e] px-4 py-2.5">
            <div className="flex items-center gap-2 font-mono text-xs text-[#F4F4F5]">
              <FileCode size={13} className="text-[#88BDA4]" aria-hidden="true" />
              <span>{drill.fileName}</span>
            </div>
            <span className="font-mono text-[11px] text-[#88BDA4]">Editable</span>
          </div>

          <div className="flex flex-1 flex-col justify-between space-y-3 p-3.5 sm:space-y-4 sm:p-5">
            {/* Compact 1-line title banner inside Code tab on mobile */}
            <div className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#11141e] px-3 py-1.5 text-xs lg:hidden">
              <span className="truncate font-semibold text-[#F4F4F5]">{drill.title}</span>
              <button
                type="button"
                onClick={() => setMobilePanel('spec')}
                className="shrink-0 font-mono text-[11px] text-[#88BDA4] underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
              >
                Read spec
              </button>
            </div>

            {/* Live code readout */}
            <pre className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0c0e14] p-3.5 font-mono text-[11px] leading-relaxed text-zinc-200 sm:text-xs">
              <code className="block whitespace-pre">
                <span className="text-zinc-400">{drill.signatureStart}</span>
                {'\n'}
                <span
                  className={
                    current.guard === drill.guardOptions[drill.guardOptions.length - 1].id
                      ? 'text-emerald-300'
                      : 'text-rose-300'
                  }
                >
                  {activeGuard.code}
                </span>
                {'\n'}
                <span
                  className={
                    current.logic === drill.logicOptions[drill.logicOptions.length - 1].id
                      ? 'text-[#88BDA4]'
                      : 'text-amber-300'
                  }
                >
                  {activeLogic.code}
                </span>
                {drill.signatureEnd ? `\n${drill.signatureEnd}` : ''}
              </code>
            </pre>

            {/* Two-step code controls */}
            <div className="space-y-3">
              <div className="space-y-1.5">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  {drill.guardLabel}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {drill.guardOptions.map((opt) => {
                    const selected = current.guard === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectOption('guard', opt.id)}
                        className={`min-h-[38px] rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] ${
                          selected
                            ? 'border-[#88BDA4] bg-[#88BDA4]/15 font-semibold text-[#88BDA4]'
                            : 'border-white/[0.1] bg-[#12151e] text-zinc-300 hover:border-white/[0.22] hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  {drill.logicLabel}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {drill.logicOptions.map((opt) => {
                    const selected = current.logic === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectOption('logic', opt.id)}
                        className={`min-h-[38px] rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] ${
                          selected
                            ? 'border-[#88BDA4] bg-[#88BDA4]/15 font-semibold text-[#88BDA4]'
                            : 'border-white/[0.1] bg-[#12151e] text-zinc-300 hover:border-white/[0.22] hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom action row inside code lane */}
            <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] pt-3">
              <button
                type="button"
                onClick={allPassed ? handleReset : handleApplySolution}
                className="min-h-[36px] rounded px-1 font-mono text-xs text-[#88BDA4] underline underline-offset-4 transition-colors hover:text-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
              >
                {allPassed ? 'Restore starter bug' : 'Preview passing fix'}
              </button>

              <button
                type="button"
                onClick={() => setMobilePanel('judge')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#88BDA4] px-4 py-1.5 text-xs font-semibold text-[#090A0F] transition-colors hover:bg-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] lg:hidden"
              >
                <Play size={12} fill="currentColor" aria-hidden="true" />
                <span>Check Verdict ({passedCount}/{results.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Lane 3: Live Judge Verdict */}
        <div
          className={`flex-col justify-between bg-[#10131c]/50 p-4 sm:p-5 lg:col-span-3 lg:flex ${
            mobilePanel === 'judge' ? 'flex' : 'hidden'
          }`}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                03. Judge Output
              </span>
              <button
                type="button"
                onClick={allPassed ? handleReset : handleApplySolution}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#88BDA4] px-3.5 py-1 text-xs font-semibold text-[#090A0F] transition-colors hover:bg-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
                aria-label={allPassed ? 'Restore starter bug' : 'Run passing check'}
              >
                <Play size={11} fill="currentColor" aria-hidden="true" />
                <span>{allPassed ? 'Reset' : 'Test Fix'}</span>
              </button>
            </div>

            <div
              aria-live="polite"
              className={`rounded-xl border p-3.5 transition-colors ${
                allPassed
                  ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                  : 'border-rose-500/40 bg-rose-950/30 text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {allPassed ? (
                  <CheckCircle2 size={16} className="shrink-0 text-emerald-400" aria-hidden="true" />
                ) : (
                  <AlertCircle size={16} className="shrink-0 text-rose-400" aria-hidden="true" />
                )}
                <span className="font-mono text-xs font-bold tabular-nums">
                  {allPassed
                    ? `PASS (${passedCount}/${results.length})`
                    : `FAIL (${passedCount}/${results.length})`}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">{hint}</p>
            </div>

            <div className="space-y-1.5">
              {results.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-[#090A0F] px-3 py-2 font-mono text-[11px]"
                >
                  <div className="min-w-0">
                    <div className="truncate text-zinc-200">{r.label}</div>
                    <div className="truncate text-[10px] text-zinc-400">{r.inputPreview}</div>
                  </div>
                  <span
                    className={`shrink-0 font-bold ${
                      r.passed ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {r.passed ? 'PASS' : 'FAIL'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-[11px] text-zinc-400">
            <span>Reference hidden</span>
            <span className="text-[#88BDA4]">Until pass</span>
          </div>
        </div>
      </div>

      {/* Bottom Launch Bar */}
      <div className="flex flex-col items-start justify-between gap-2 border-t border-white/[0.08] bg-[#131620] px-4 py-3 text-xs text-zinc-300 sm:flex-row sm:items-center">
        <span>Zero autocomplete. Every line inside Studio is written by your hands.</span>
        <Link
          href={`/studio?builtin=${drill.studioId}`}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md font-mono font-semibold text-[#88BDA4] transition-colors hover:text-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
        >
          <span>Open {drill.language} Drill in Studio</span>
          <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
