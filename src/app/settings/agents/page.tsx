import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import AgentKeysPage from './AgentKeysPage';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'AI agents | KeepCoding',
  description: 'Connect an AI agent to create practice challenges in your account.',
};

async function AgentKeysContent() {
  if (isSupabaseConfigured()) {
    let signedIn = false;
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      signedIn = Boolean(user);
    } catch {
      // ignore
    }

    if (!signedIn) {
      redirect('/login?next=/settings/agents');
    }
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3002').replace(/\/$/, '');
  return <AgentKeysPage endpoint={`${siteUrl}/api/mcp`} />;
}

export default function AgentKeysRoute() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-zinc-950" />}>
      <AgentKeysContent />
    </Suspense>
  );
}
