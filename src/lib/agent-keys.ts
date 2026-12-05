import { createHash, randomBytes } from 'node:crypto';

// Personal keys a user gives to an AI agent for /api/mcp. Only the SHA-256 hash is stored.
// Keys carry 256 random bits, so a fast hash is enough; a slow password hash would only add latency.
export const AGENT_KEY_PREFIX = 'kmc_';
const AGENT_KEY_PATTERN = /^kmc_[A-Za-z0-9_-]{43}$/;

export function generateAgentKey(): { key: string; prefix: string; hash: string } {
  const key = `${AGENT_KEY_PREFIX}${randomBytes(32).toString('base64url')}`;
  return { key, prefix: key.slice(0, 12), hash: hashAgentKey(key) };
}

export function hashAgentKey(key: string): string {
  return createHash('sha256').update(key, 'utf8').digest('hex');
}

export function isAgentKeyFormat(value: string): boolean {
  return AGENT_KEY_PATTERN.test(value);
}
