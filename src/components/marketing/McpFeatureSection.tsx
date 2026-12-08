'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy, Terminal } from 'lucide-react';

type McpClientId = 'claude' | 'cursor' | 'codex';

const CLIENTS: Record<McpClientId, { label: string; command: string }> = {
  claude: {
    label: 'Claude Code',
    command: 'claude mcp add --transport http --scope user keepcoding https://keepmecoding.ethiodeploy.app/api/mcp --header "Authorization: Bearer <key>"',
  },
  cursor: {
    label: 'Cursor',
    command: '{\n  "mcpServers": {\n    "keepcoding": {\n      "url": "https://keepmecoding.ethiodeploy.app/api/mcp",\n      "headers": { "Authorization": "Bearer ${env:KEEPCODING_KEY}" }\n    }\n  }\n}',
  },
  codex: {
    label: 'Codex',
    command: '[mcp_servers.keepcoding]\nurl = "https://keepmecoding.ethiodeploy.app/api/mcp"\nbearer_token_env_var = "KEEPCODING_KEY"',
  },
};

const MCP_TOOLS = ['get_challenge_format', 'create_challenge', 'list_my_challenges'];

export default function McpFeatureSection() {
  const [client, setClient] = useState<McpClientId>('claude');
  const [copied, setCopied] = useState(false);

  const active = CLIENTS[client];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(active.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked in non-secure contexts; command stays selectable.
    }
  }

  return (
    <section
      id="mcp"
      className="scroll-mt-20 border-b border-white/[0.14] bg-[#0e1715]"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="space-y-4 lg:col-span-5">
          <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#88BDA4]">
            04 // MCP AGENT SYNC
          </span>
          <h2 className="text-balance text-2xl font-extrabold tracking-tight text-[#F4F4F5] sm:text-3xl">
            Push drills straight from your coding agent.
          </h2>
          <p className="text-sm leading-relaxed text-zinc-200">
            Connect Claude Code, Cursor, or Codex over HTTP so your agent creates private challenges inside your account.
          </p>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {MCP_TOOLS.map((tool) => (
              <span
                key={tool}
                className="rounded-md border border-[#88BDA4]/40 bg-[#142520] px-2.5 py-1 font-mono text-[11px] text-[#88BDA4]"
              >
                {tool}
              </span>
            ))}
          </div>

          <div className="pt-1">
            <Link
              href="/settings/agents"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded font-mono text-xs font-semibold text-[#88BDA4] transition-colors hover:text-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
            >
              <span>Create Personal Agent Key</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-[#88BDA4]/45 bg-[#121c22] p-4 shadow-[0_18px_45px_rgba(0,0,0,0.45)] sm:p-5 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.12] pb-3">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Select MCP client">
              {(Object.keys(CLIENTS) as McpClientId[]).map((id) => {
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
                    className={`min-h-[36px] rounded-md px-3 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] ${
                      selected
                        ? 'bg-[#88BDA4] font-semibold text-[#090A0F]'
                        : 'border border-white/[0.14] bg-[#0b1116] text-zinc-200 hover:border-[#88BDA4]/45 hover:text-white'
                    }`}
                  >
                    {CLIENTS[id].label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy MCP command"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#0b1116] px-2.5 py-1 font-mono text-xs text-zinc-200 transition-colors hover:border-[#88BDA4]/50 hover:text-[#88BDA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
            >
              {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#090d12] p-3.5">
            <Terminal size={14} className="mt-1 shrink-0 text-[#88BDA4]" aria-hidden="true" />
            <pre className="min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere] font-mono text-xs leading-relaxed text-emerald-200">
              <code>{active.command}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
