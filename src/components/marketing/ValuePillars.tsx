'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy, Layers, Terminal, Code2 } from 'lucide-react';

type McpClientId = 'claude' | 'cursor' | 'codex';

const MCP_SNIPPETS: Record<McpClientId, { label: string; snippet: string }> = {
  claude: {
    label: 'Claude Code',
    snippet: 'claude mcp add --transport http --scope user keepcoding https://keepmecoding.ethiodeploy.app/api/mcp --header "Authorization: Bearer <key>"',
  },
  cursor: {
    label: 'Cursor',
    snippet: '{\n  "mcpServers": {\n    "keepcoding": {\n      "url": "https://keepmecoding.ethiodeploy.app/api/mcp",\n      "headers": { "Authorization": "Bearer ${env:KEEPCODING_KEY}" }\n    }\n  }\n}',
  },
  codex: {
    label: 'Codex',
    snippet: '[mcp_servers.keepcoding]\nurl = "https://keepmecoding.ethiodeploy.app/api/mcp"\nbearer_token_env_var = "KEEPCODING_KEY"',
  },
};

const LANGUAGE_COUNTS = [
  { name: 'TypeScript', count: 12 },
  { name: 'Go', count: 12 },
  { name: 'Python', count: 12 },
  { name: 'PHP', count: 12 },
  { name: 'Rust', count: 12 },
];

const DEPTH_BANDS = [
  { band: 'Starter', range: 'L1-2', scope: '1 function · 5-15 lines' },
  { band: 'Core', range: 'L3-5', scope: '2-3 functions · edge checks' },
  { band: 'Advanced', range: 'L6-8', scope: '4-5 parts · multi-file' },
  { band: 'Expert', range: 'L9-12', scope: '6-8 tasks · concurrency' },
];

export default function ValuePillars() {
  const [client, setClient] = useState<McpClientId>('claude');
  const [copied, setCopied] = useState(false);

  const activeMcp = MCP_SNIPPETS[client];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(activeMcp.snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be blocked in non-HTTPS contexts; text remains selectable.
    }
  }

  return (
    <section
      id="practice-modes"
      className="scroll-mt-20 border-b border-white/[0.08] bg-[#090A0F] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6 sm:space-y-12">
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-end">
          <div className="max-w-xl space-y-2">
            <span className="block font-mono text-xs uppercase tracking-wider text-[#88BDA4]">
              01 // THREE WAYS TO PRACTICE
            </span>
            <h2 className="text-balance text-2xl font-extrabold tracking-tight text-[#F4F4F5] sm:text-4xl">
              Use built-in drills, bring your own AI prompt, or push challenges straight from MCP.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-300">
            Let AI design the problem while you stay strictly responsible for writing every line of the fix.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Mode 01: Built-in 60-Challenge Library */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-[#11131A] p-5 sm:p-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#88BDA4]">01 // BUILT-IN LIBRARY</span>
                <Layers size={16} className="text-zinc-400" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold tracking-tight text-[#F4F4F5]">
                  60 curated challenges across 5 languages
                </h3>
                <p className="text-sm leading-relaxed text-zinc-300">
                  Start immediately with real production specs scaling from single-function drills to multi-file architecture.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {LANGUAGE_COUNTS.map((lang) => (
                  <span
                    key={lang.name}
                    className="rounded-md border border-white/[0.08] bg-[#090A0F] px-2.5 py-1 font-mono text-[11px] text-zinc-200"
                  >
                    {lang.name} <span className="text-[#88BDA4]">{lang.count}</span>
                  </span>
                ))}
              </div>

              <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#090A0F] p-3">
                {DEPTH_BANDS.map((tier) => (
                  <div
                    key={tier.band}
                    className="flex items-center justify-between gap-3 text-xs font-mono"
                  >
                    <span className="shrink-0 whitespace-nowrap text-[#F4F4F5]">
                      {tier.range} · {tier.band}
                    </span>
                    <span className="text-right text-[11px] text-zinc-400">{tier.scope}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 border-t border-white/[0.08] pt-4">
              <Link
                href="/challenges"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md font-mono text-xs font-semibold text-[#88BDA4] transition-colors hover:text-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
              >
                <span>Browse Library</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Mode 02: Prompt Wizard + Custom Creator */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-[#11131A] p-5 sm:p-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#88BDA4]">02 // PROMPT WIZARD</span>
                <Code2 size={16} className="text-zinc-400" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold tracking-tight text-[#F4F4F5]">
                  Generate custom drills with any AI
                </h3>
                <p className="text-sm leading-relaxed text-zinc-300">
                  Pick any domain, difficulty (1 to 12), and challenge type including custom Other topics, then paste the tagged output into Studio.
                </p>
              </div>

              <div className="space-y-2.5 rounded-xl border border-white/[0.08] bg-[#090A0F] p-3.5 font-mono text-[11px]">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="shrink-0 whitespace-nowrap text-zinc-400">STEP 1</span>
                  <span className="text-right text-zinc-200">Pick track, depth &amp; custom type</span>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="shrink-0 whitespace-nowrap text-zinc-400">STEP 2</span>
                  <span className="text-right text-zinc-200">Run in ChatGPT, Claude, or Gemini</span>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="shrink-0 whitespace-nowrap text-zinc-400">STEP 3</span>
                  <span className="text-right text-[#88BDA4]">Paste spec &amp; solve by hand</span>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-zinc-400">
                Every level evaluates working logic, structure, validation, security, and edge-case debugging together.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-white/[0.08] pt-4">
              <Link
                href="/prompt"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md font-mono text-xs font-semibold text-[#88BDA4] transition-colors hover:text-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
              >
                <span>Open Prompt Wizard</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
              <Link
                href="/challenges/create"
                className="inline-flex min-h-[40px] items-center gap-1 rounded-md font-mono text-xs text-zinc-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
              >
                <span>Creator</span>
              </Link>
            </div>
          </div>

          {/* Mode 03: MCP Agent Connection */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#88BDA4]/40 bg-[#131722] p-5 sm:p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#88BDA4]">03 // MCP AGENT SYNC</span>
                <Terminal size={16} className="text-[#88BDA4]" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold tracking-tight text-[#F4F4F5]">
                  Push drills straight from your coding agent
                </h3>
                <p className="text-sm leading-relaxed text-zinc-300">
                  Connect Claude Code, Cursor, or Codex over Streamable HTTP so your agent creates private challenges directly in your account.
                </p>
              </div>

              {/* Client Switcher */}
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Select MCP client">
                {(Object.keys(MCP_SNIPPETS) as McpClientId[]).map((id) => {
                  const selected = client === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        setClient(id);
                        setCopied(false);
                      }}
                      className={`min-h-[36px] rounded-md px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] ${
                        selected
                          ? 'bg-[#88BDA4] font-semibold text-[#090A0F]'
                          : 'border border-white/[0.1] bg-[#090A0F] text-zinc-300 hover:text-white'
                      }`}
                    >
                      {MCP_SNIPPETS[id].label}
                    </button>
                  );
                })}
              </div>

              {/* Real Config Snippet */}
              <div className="rounded-xl border border-white/[0.1] bg-[#090A0F] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    /api/mcp · Streamable HTTP
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    aria-label="Copy MCP setup snippet"
                    className="inline-flex min-h-[32px] items-center gap-1 rounded border border-white/[0.1] bg-[#12151e] px-2 py-1 font-mono text-[11px] text-zinc-200 transition-colors hover:border-[#88BDA4]/50 hover:text-[#88BDA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
                  >
                    {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] font-mono text-[11px] leading-relaxed text-zinc-300">
                  <code>{activeMcp.snippet}</code>
                </pre>
              </div>
            </div>

            <div className="mt-6 border-t border-white/[0.08] pt-4">
              <Link
                href="/settings/agents"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md font-mono text-xs font-semibold text-[#88BDA4] transition-colors hover:text-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
              >
                <span>Generate Personal Agent Key</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
