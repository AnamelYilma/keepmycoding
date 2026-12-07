import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { apiErrorPayload } from '@/lib/errors';

function generateInviteToken(): string {
  // 18 bytes base64url yields 24 url-safe alphanumeric characters
  return 'inv_' + crypto.randomBytes(18).toString('base64url');
}

// GET /api/challenges/[id]/invites - List active invites for author
export async function GET(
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

    if (!user) {
      return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
    }

    // Verify ownership
    const { data: challenge } = await supabase
      .from('challenges')
      .select('id, owner_id')
      .eq('id', id)
      .maybeSingle();

    if (!challenge || challenge.owner_id !== user.id) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    }

    const { data: invites, error } = await supabase
      .from('challenge_invites')
      .select('id, challenge_id, token, created_by, recipient_email, max_uses, uses_count, expires_at, is_revoked, created_at')
      .eq('challenge_id', id)
      .order('created_at', { ascending: false });

    if (error) {
      const { body, status } = apiErrorPayload(error, 'Could not list invites.');
      return NextResponse.json(body, { status });
    }

    return NextResponse.json({ invites: invites ?? [] });
  } catch (err) {
    const { body, status } = apiErrorPayload(err, 'Could not list invites.');
    return NextResponse.json(body, { status });
  }
}

// POST /api/challenges/[id]/invites - Create a new invite token
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Storage not configured' }, { status: 503 });
  }

  try {
    const { id } = await context.params;
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Sign in to generate invite links.' }, { status: 401 });
    }

    // Fetch challenge to verify permissions
    const adminSupabase = createSupabaseAdminClient();
    const { data: challenge, error: challengeError } = await adminSupabase
      .from('challenges')
      .select('id, owner_id, title, visibility')
      .eq('id', id)
      .maybeSingle();

    if (challengeError) {
      const { body, status } = apiErrorPayload(challengeError, 'Could not load challenge.', 503);
      return NextResponse.json(body, { status });
    }

    if (!challenge) {
      return NextResponse.json({ error: 'Challenge not found.' }, { status: 404 });
    }

    const isPublic = challenge.visibility === 'public';
    const isOwner = challenge.owner_id === user.id;

    // Private and temporary challenges require the challenge author
    if (!isPublic && !isOwner) {
      return NextResponse.json({ error: 'Only the challenge author can generate invite links for private challenges.' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const rawDays = Number(body.expiresInDays);
    const expiresInDays = Number.isFinite(rawDays) && rawDays > 0 ? Math.min(365, Math.floor(rawDays)) : 0;
    const rawMaxUses = Number(body.maxUses);
    const maxUses = body.maxUses && Number.isFinite(rawMaxUses) ? Math.max(1, Math.floor(rawMaxUses)) : null;
    const recipientEmail = typeof body.recipientEmail === 'string' && body.recipientEmail.trim()
      ? body.recipientEmail.trim().toLowerCase()
      : null;

    let expiresAt: string | null = null;
    if (expiresInDays > 0) {
      const expDate = new Date();
      expDate.setDate(expDate.getDate() + expiresInDays);
      expiresAt = expDate.toISOString();
    }

    const creatorId = user.id;

    // Check if an identical active link already exists
    if (!recipientEmail && !maxUses && !expiresInDays) {
      const { data: existing } = await adminSupabase
        .from('challenge_invites')
        .select('*')
        .eq('challenge_id', id)
        .eq('created_by', creatorId)
        .eq('is_revoked', false)
        .is('recipient_email', null)
        .is('max_uses', null)
        .is('expires_at', null)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (existing) {
        return NextResponse.json({ invite: existing, created: false });
      }
    }

    const token = generateInviteToken();

    const { data: newInvite, error: insertError } = await adminSupabase
      .from('challenge_invites')
      .insert({
        challenge_id: id,
        token,
        created_by: creatorId,
        recipient_email: recipientEmail,
        max_uses: maxUses,
        expires_at: expiresAt,
        is_revoked: false,
      })
      .select()
      .single();

    if (insertError) {
      const { body, status } = apiErrorPayload(insertError, 'Could not create invite.');
      return NextResponse.json(body, { status });
    }

    return NextResponse.json({ invite: newInvite, created: true }, { status: 201 });
  } catch (err) {
    const { body, status } = apiErrorPayload(err, 'Could not create invite.');
    return NextResponse.json(body, { status });
  }
}
