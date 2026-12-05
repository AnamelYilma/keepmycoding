import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';

// DELETE /api/agent-keys/[id] - Revoke a key. It stops working on the agent's next call.
export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Storage not configured' }, { status: 503 });
  }

  try {
    const { id } = await context.params;
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });

    const { data, error } = await supabase
      .from('agent_api_keys')
      .update({ revoked_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', user.id)
      .is('revoked_at', null)
      .select('id')
      .maybeSingle();

    if (error) return NextResponse.json({ error: 'Could not revoke the key.' }, { status: 500 });
    if (!data) return NextResponse.json({ error: 'Key not found or already revoked.' }, { status: 404 });
    return NextResponse.json({ revoked: true });
  } catch {
    return NextResponse.json({ error: 'Could not revoke the key.' }, { status: 500 });
  }
}
