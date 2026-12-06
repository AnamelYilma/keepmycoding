import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { generateAgentKey } from '@/lib/agent-keys';

const keyColumns = 'id,name,key_prefix,created_at,last_used_at,revoked_at';

// GET /api/agent-keys - List the signed-in user's agent keys (never the key or its hash)
export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Storage not configured' }, { status: 503 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });

    const { data, error } = await supabase
      .from('agent_api_keys')
      .select(keyColumns)
      .eq('user_id', user.id)
      // Active keys first, so the 50-row cap never hides one from the active count.
      .order('revoked_at', { ascending: false, nullsFirst: true })
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) return NextResponse.json({ error: 'Could not load agent keys.' }, { status: 500 });
    return NextResponse.json({ keys: data ?? [] });
  } catch {
    return NextResponse.json({ error: 'Could not load agent keys.' }, { status: 500 });
  }
}

// POST /api/agent-keys - Create a key. The raw key is returned once and never stored.
export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Storage not configured' }, { status: 503 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });

    const body = await request.json().catch(() => ({}));
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    if (name.length < 1 || name.length > 60) {
      return NextResponse.json({ error: 'Name the key in 1 to 60 characters.' }, { status: 400 });
    }

    const { key, prefix, hash } = generateAgentKey();
    const { data, error } = await supabase
      .from('agent_api_keys')
      .insert({ user_id: user.id, name, key_prefix: prefix, key_hash: hash })
      .select(keyColumns)
      .single();

    if (error || !data) {
      const limitReached = error?.message?.includes('Agent key limit reached');
      return NextResponse.json(
        { error: limitReached ? 'You can have 5 active keys. Revoke one first.' : 'Could not create the key.' },
        { status: limitReached ? 409 : 500 }
      );
    }

    return NextResponse.json({ key, record: data }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Could not create the key.' }, { status: 500 });
  }
}
