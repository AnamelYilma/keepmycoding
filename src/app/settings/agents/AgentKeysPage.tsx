'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Check, Copy, Loader2, Terminal } from 'lucide-react';
import AppNav from '@/components/navigation/AppNav';
import { humanizeClientError, readJsonSafely, responseErrorMessage } from '@/lib/errors';

interface AgentKey {
  id: string;
  name: string;
  key_prefix: string;
  created_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
}

type ClientId = 'claude' | 'cursor' | 'codex' | 'other';

const CLIENTS: { id: ClientId; label: string }[] = [
  { id: 'claude', label: 'Claude Code' },
  { id: 'cursor', label: 'Cursor' },
  { id: 'codex', label: 'Codex' },
  { id: 'other', label: 'Other' },
];

function setupSnippet(client: ClientId, endpoint: string): string {
  switch (client) {
    case 'claude':
      return `# User scope keeps the key in your home config, out of project files\nclaude mcp add --transport http --scope user keepcoding ${endpoint} --header "Authorization: Bearer <your key>"`;
    case 'cursor':
      return `// ~/.cursor/mcp.json (set KEEPCODING_KEY in your shell profile)\n{\n  "mcpServers": {\n    "keepcoding": {\n      "url": "${endpoint}",\n      "headers": { "Authorization": "Bearer \${env:KEEPCODING_KEY}" }\n    }\n  }\n}`;
    case 'codex':
      return `# ~/.codex/config.toml (set KEEPCODING_KEY in your shell profile)\n[mcp_servers.keepcoding]\nurl = "${endpoint}"\nbearer_token_env_var = "KEEPCODING_KEY"`;
    default:
      return `Server URL: ${endpoint}\nTransport: Streamable HTTP\nHeader: Authorization: Bearer <your key>`;
  }
}

async function fetchKeys(): Promise<AgentKey[]> {
  const res = await fetch('/api/agent-keys', { cache: 'no-store' });
  const data = await readJsonSafely(res);
  if (!res.ok || !data) throw new Error(responseErrorMessage(data, res.status, 'Could not load agent keys.'));
  return (data.keys as AgentKey[]) ?? [];
}

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Never';
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // Clipboard blocked: the value stays selectable on screen.
        }
      }}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400"
      aria-label={label}
    >
      {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

export default function AgentKeysPage({ endpoint }: { endpoint: string }) {
  const [keys, setKeys] = useState<AgentKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [newKey, setNewKey] = useState('');
  const [client, setClient] = useState<ClientId>('claude');

  const loadKeys = useCallback(
    () =>
      fetchKeys()
        .then(setKeys)
        .catch((cause) => setError(humanizeClientError(cause, 'We could not load your agent keys. Please try again.')))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    let active = true;
    fetchKeys()
      .then((list) => active && setKeys(list))
      .catch((cause) => active && setError(humanizeClientError(cause, 'We could not load your agent keys. Please try again.')))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setCreating(true);
    try {
      const res = await fetch('/api/agent-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const data = await readJsonSafely(res);
      if (!res.ok || !data) throw new Error(responseErrorMessage(data, res.status, 'Could not create the key.'));
      setNewKey(String(data.key));
      setName('');
      await loadKeys();
    } catch (cause) {
      setError(humanizeClientError(cause, 'We could not create the key. Please try again.'));
    } finally {
      setCreating(false);
    }
  }

  async function handleRevoke(key: AgentKey) {
    if (!window.confirm(`Revoke "${key.name}"? Agents using it stop working right away.`)) return;
    setError('');
    setRevokingId(key.id);
    try {
      const res = await fetch(`/api/agent-keys/${key.id}`, { method: 'DELETE' });
      const data = await readJsonSafely(res);
      if (!res.ok) throw new Error(responseErrorMessage(data, res.status, 'Could not revoke the key.'));
      await loadKeys();
    } catch (cause) {
      setError(humanizeClientError(cause, 'We could not revoke the key. Please try again.'));
    } finally {
      setRevokingId(null);
    }
  }

  const activeCount = keys.filter((key) => !key.revoked_at).length;
  const snippet = setupSnippet(client, endpoint);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <AppNav />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <h1 className="text-xl font-semibold tracking-tight">AI agents</h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400">
          Give an AI agent a personal key and it can create practice challenges in your account through MCP.
          Agent-created challenges are always private. You choose what to publish.
        </p>

        {error && (
          <div role="alert" className="mt-6 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-zinc-900 px-3 py-2.5 text-sm text-rose-400">
            <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <section className="mt-8 rounded-xl border border-zinc-800 bg-zinc-900 p-5" aria-labelledby="create-key-heading">
          <h2 id="create-key-heading" className="text-sm font-semibold">Create a key</h2>
          <form onSubmit={handleCreate} className="mt-3 flex flex-col gap-2 sm:flex-row">
            <label htmlFor="key-name" className="sr-only">Key name</label>
            <input
              id="key-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={60}
              required
              placeholder="Name, e.g. Claude Code on laptop"
              className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-700 focus:outline-none"
            />
            <button
              type="submit"
              disabled={creating || activeCount >= 5 || !name.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#88BDA4] px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-[#9cd1b8] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400"
            >
              {creating && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
              Create key
            </button>
          </form>
          <p className="mt-2 text-xs text-zinc-500">{activeCount} of 5 active keys used.</p>

          {newKey && (
            <div className="mt-4 rounded-lg border border-amber-500/30 bg-zinc-950 p-3">
              <p className="text-xs font-medium text-amber-400">Copy this key now. It is shown only once.</p>
              <div className="mt-2 flex items-center gap-2">
                <code className="min-w-0 flex-1 select-all break-all rounded-md bg-zinc-900 px-2.5 py-1.5 font-mono text-xs text-zinc-100">{newKey}</code>
                <CopyButton value={newKey} label="Copy key" />
              </div>
              <p className="mt-2 text-xs text-zinc-500">Keep it out of git. Store it in an environment variable as shown below.</p>
            </div>
          )}
        </section>

        <section className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900 p-5" aria-labelledby="connect-heading">
          <h2 id="connect-heading" className="flex items-center gap-2 text-sm font-semibold">
            <Terminal size={15} className="text-zinc-400" aria-hidden="true" />
            Connect your agent
          </h2>
          <div className="mt-3 flex flex-wrap gap-1" role="group" aria-label="Agent">
            {CLIENTS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={client === item.id}
                onClick={() => setClient(item.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 ${
                  client === item.id ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:bg-zinc-950 hover:text-zinc-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-start gap-2">
            <pre className="min-w-0 flex-1 overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs leading-relaxed text-zinc-300">{snippet}</pre>
            <CopyButton value={snippet} label="Copy setup" />
          </div>
          <p className="mt-3 text-xs text-zinc-500">
            Then ask your agent, for example: &quot;Make me a level 6 KeepCoding challenge on race conditions in Go.&quot;
          </p>
        </section>

        <section className="mt-6" aria-labelledby="keys-heading">
          <h2 id="keys-heading" className="text-sm font-semibold">Your keys</h2>
          {loading ? (
            <p className="mt-3 text-sm text-zinc-500">Loading keys...</p>
          ) : keys.length === 0 ? (
            <p className="mt-3 text-sm text-zinc-500">No keys yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-zinc-800 rounded-xl border border-zinc-800">
              {keys.map((key) => (
                <li key={key.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-100">{key.name}</p>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      <code className="font-mono">{key.key_prefix}...</code>
                      {' · '}Created {formatDate(key.created_at)}
                      {' · '}Last used {formatDate(key.last_used_at)}
                    </p>
                  </div>
                  {key.revoked_at ? (
                    <span className="text-xs text-zinc-500">Revoked {formatDate(key.revoked_at)}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRevoke(key)}
                      disabled={revokingId === key.id}
                      className="self-start rounded-md border border-zinc-800 px-2.5 py-1.5 text-xs font-medium text-rose-400 transition-colors hover:border-rose-500/30 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 sm:self-auto"
                    >
                      {revokingId === key.id ? 'Revoking...' : 'Revoke'}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
