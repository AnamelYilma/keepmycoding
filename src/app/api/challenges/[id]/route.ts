import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { apiErrorPayload } from '@/lib/errors';

const solverColumns = 'id,owner_id,owner_name,title,summary,topic,language,track,level,challenge_type,visibility,challenge,reason,learning_goal,created_at';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Challenge storage is not configured.' }, { status: 503 });
  }

  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const inviteToken = searchParams.get('invite');
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    const initialRes = await supabase
      .from('challenges')
      .select(solverColumns)
      .eq('id', id)
      .maybeSingle();

    let data = initialRes.data;
    const error = initialRes.error;

    if (error) {
      const { body, status } = apiErrorPayload(error, 'Could not load this challenge.', 503);
      return NextResponse.json(body, { status });
    }

    // If RLS hid a private challenge before invite acceptance, check the invite token first.
    if (!data && inviteToken) {
      const { data: invite } = await supabase
        .from('challenge_invites')
        .select('id,expires_at,max_uses,uses_count,is_revoked')
        .eq('challenge_id', id)
        .eq('token', inviteToken)
        .eq('is_revoked', false)
        .maybeSingle();

      const notExpired = !invite?.expires_at || new Date(invite.expires_at).getTime() > Date.now();
      const hasRemainingUses = invite?.max_uses === null || invite?.max_uses === undefined || invite.uses_count < invite.max_uses;

      if (invite && notExpired && hasRemainingUses && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        const admin = createSupabaseAdminClient();
        const adminRes = await admin
          .from('challenges')
          .select(solverColumns)
          .eq('id', id)
          .maybeSingle();
        data = adminRes.data;
      }
    }

    if (!data) {
      return NextResponse.json({ error: 'Challenge not found.' }, { status: 404 });
    }

    // Access control for private challenges
    if (data.visibility === 'private') {
      const isOwner = Boolean(user && user.id === data.owner_id);
      let hasAccess = isOwner;

      if (!hasAccess && user) {
        const { data: access } = await supabase
          .from('challenge_access')
          .select('id')
          .eq('challenge_id', id)
          .eq('user_id', user.id)
          .maybeSingle();
        hasAccess = Boolean(access);
      }

      if (!hasAccess && inviteToken) {
        const { data: invite } = await supabase
          .from('challenge_invites')
          .select('id,expires_at,max_uses,uses_count,is_revoked')
          .eq('challenge_id', id)
          .eq('token', inviteToken)
          .eq('is_revoked', false)
          .maybeSingle();
        const notExpired = !invite?.expires_at || new Date(invite.expires_at).getTime() > Date.now();
        const hasRemainingUses = invite?.max_uses === null || invite?.max_uses === undefined || invite.uses_count < invite.max_uses;
        hasAccess = Boolean(invite && notExpired && hasRemainingUses);
      }

      if (!hasAccess) {
        return NextResponse.json(
          { error: 'This is a private challenge. You need a valid invitation link to access it.' },
          { status: 403 }
        );
      }
    }

    let attempts = undefined;
    if (user?.id === data.owner_id) {
      const { data: attemptRows } = await supabase.rpc('get_challenge_attempts', { p_challenge_id: id });
      attempts = attemptRows ?? [];
    }

    return NextResponse.json({ challenge: data, attempts });
  } catch (cause) {
    const { body, status } = apiErrorPayload(cause, 'Could not load this challenge.', 503);
    return NextResponse.json(body, { status });
  }
}
