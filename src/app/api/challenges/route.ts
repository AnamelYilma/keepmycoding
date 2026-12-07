import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { prepareChallenge } from '@/lib/challenges/prepare';
import { apiErrorPayload } from '@/lib/errors';

const publicColumns = 'id,owner_id,owner_name,title,summary,topic,language,track,level,challenge_type,visibility,reason,learning_goal,created_at';

export async function GET() {
  if (!isSupabaseConfigured()) return NextResponse.json({ challenges: [], sharedChallenges: [], configured: false });

  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Query visible challenges: public community challenges, plus user's own challenges
    let data: Array<Record<string, unknown>> | null = null;
    let queryError: unknown = null;

    if (user) {
      // 1. Try with user ownership filter first (filters before order/limit)
      const userRes = await supabase
        .from('challenges')
        .select(publicColumns)
        .or(`visibility.eq.public,owner_id.eq.${user.id}`)
        .order('created_at', { ascending: false })
        .limit(200);

      if (!userRes.error) {
        data = userRes.data;
      } else {
        console.warn('[API /api/challenges GET] .or() filter returned error, falling back to direct select:', userRes.error);
        // 2. Fallback to direct select where Supabase RLS handles filtering automatically
        const fallbackRes = await supabase
          .from('challenges')
          .select(publicColumns)
          .order('created_at', { ascending: false })
          .limit(200);
        data = fallbackRes.data;
        queryError = fallbackRes.error;
      }
    } else {
      const anonRes = await supabase
        .from('challenges')
        .select(publicColumns)
        .eq('visibility', 'public')
        .order('created_at', { ascending: false })
        .limit(200);
      data = anonRes.data;
      queryError = anonRes.error;
    }

    let userProfile: { id: string; email?: string; name: string } | null = null;
    let myAttempts: { challenge_id: string; started_at: string; completed_at: string | null }[] = [];
    let authorAttempts: { challenge_id: string; solver_id: string; solver_name: string; started_at: string; completed_at: string | null }[] = [];
    let sharedChallenges: Array<Record<string, unknown>> = [];

    if (user) {
      userProfile = {
        id: user.id,
        email: user.email,
        name: (user.user_metadata?.full_name as string) || user.email?.split('@')[0] || 'KeepCoding developer',
      };

      try {
        const ownedChallengeIds = (data ?? [])
          .filter((item) => item.owner_id === user.id)
          .map((item) => item.id as string);

        const [attemptsRes, authorAttemptsRes, accessRes] = await Promise.allSettled([
          supabase
            .from('challenge_attempts')
            .select('challenge_id,started_at,completed_at')
            .eq('solver_id', user.id)
            .limit(300),
          ownedChallengeIds.length > 0
            ? supabase
                .from('challenge_attempts')
                .select('challenge_id,solver_id,started_at,completed_at')
                .in('challenge_id', ownedChallengeIds)
                .limit(500)
            : Promise.resolve({ data: [], error: null }),
          supabase
            .from('challenge_access')
            .select('challenge_id,granted_at')
            .eq('user_id', user.id)
            .limit(200),
        ]);

        if (attemptsRes.status === 'fulfilled' && attemptsRes.value.data) {
          myAttempts = attemptsRes.value.data;
        }
        if (authorAttemptsRes.status === 'fulfilled' && authorAttemptsRes.value.data) {
          const rawAuthorAttempts = authorAttemptsRes.value.data as {
            challenge_id: string;
            solver_id: string;
            started_at: string;
            completed_at: string | null;
          }[];
          const activeOwnedIds = Array.from(new Set(rawAuthorAttempts.map((row) => row.challenge_id))).slice(0, 25);
          const rpcResults = await Promise.allSettled(
            activeOwnedIds.map(async (challengeId) => {
              const { data: rows, error: rpcError } = await supabase.rpc('get_challenge_attempts', {
                p_challenge_id: challengeId,
              });
              if (rpcError || !Array.isArray(rows)) return null;
              return rows.map((row: {
                solver_id: string;
                solver_name: string;
                started_at: string;
                completed_at: string | null;
              }) => ({
                challenge_id: challengeId,
                solver_id: row.solver_id,
                solver_name: row.solver_name || 'KeepCoding developer',
                started_at: row.started_at,
                completed_at: row.completed_at,
              }));
            })
          );

          const byChallenge = new Map<string, typeof authorAttempts>();
          rpcResults.forEach((res, idx) => {
            if (res.status === 'fulfilled' && res.value) {
              byChallenge.set(activeOwnedIds[idx], res.value);
            }
          });

          authorAttempts = rawAuthorAttempts.map((row) => {
            const enriched = byChallenge.get(row.challenge_id)?.find((item) => item.solver_id === row.solver_id);
            return enriched ?? {
              ...row,
              solver_name: 'KeepCoding developer',
            };
          });
        }
        if (accessRes.status === 'fulfilled' && accessRes.value.data) {
          const sharedIds = accessRes.value.data.map((r: { challenge_id: string }) => r.challenge_id);
          if (sharedIds.length > 0) {
            const { data: sharedRows, error: sharedError } = await supabase
              .from('challenges')
              .select(publicColumns)
              .in('id', sharedIds)
              .order('created_at', { ascending: false });
            if (sharedError) {
              console.warn('[API /api/challenges GET] Failed to fetch shared challenges:', sharedError);
            } else {
              sharedChallenges = sharedRows ?? [];
            }
          }
        }
      } catch (auxError) {
        console.warn('[API /api/challenges GET] Failed to fetch auxiliary attempts or access:', auxError);
      }
    }

    if (queryError) {
      console.error('[API /api/challenges GET] Supabase challenges query error:', queryError);
      const { body, status } = apiErrorPayload(queryError, 'Could not load community challenges.');
      return NextResponse.json(body, { status });
    }

    return NextResponse.json({
      challenges: data ?? [],
      sharedChallenges,
      myAttempts,
      authorAttempts,
      user: userProfile,
      configured: true,
    });
  } catch (cause) {
    console.error('[API /api/challenges GET] Unexpected error:', cause);
    const { body, status } = apiErrorPayload(cause, 'Could not load challenges.', 503);
    return NextResponse.json(body, { status });
  }
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Challenge storage is not configured.' }, { status: 503 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Sign in to save a challenge.' }, { status: 401 });

    let payload: Record<string, unknown>;
    try {
      const raw: unknown = await request.json();
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
      }
      payload = raw as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const prepared = prepareChallenge(payload);
    if (!prepared.ok) {
      return NextResponse.json({ error: prepared.error, validationErrors: prepared.validationErrors }, { status: prepared.status });
    }
    const { reference, explanation, sources, solverChallenge, ...fields } = prepared.challenge;
    const fullName = typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim().slice(0, 80)
      : '';
    const { data: saved, error: saveError } = await supabase
      .from('challenges')
      .insert({
        owner_id: user.id,
        owner_name: fullName || 'KeepCoding developer',
        title: fields.title,
        summary: fields.summary,
        topic: fields.topic,
        language: fields.language,
        track: fields.track,
        level: fields.level,
        challenge_type: fields.challengeType,
        visibility: fields.visibility,
        challenge: solverChallenge,
        reason: fields.reason,
        learning_goal: fields.learningGoal,
      })
      .select('id')
      .single();

    if (saveError || !saved) {
      const { body, status } = apiErrorPayload(saveError, 'Could not store this challenge. Please retry.');
      return NextResponse.json(body, { status });
    }

    const { error: solutionError } = await supabase.from('challenge_solutions').insert({
      challenge_id: saved.id,
      reference_solution: reference,
      author_explanation: explanation,
      source_urls: sources,
    });

    if (solutionError) {
      await supabase.from('challenges').delete().eq('id', saved.id);
      const { body, status } = apiErrorPayload(solutionError, 'Could not save the reference solution. Challenge discarded.');
      return NextResponse.json(body, { status });
    }

    return NextResponse.json({ id: saved.id }, { status: 201 });
  } catch (cause) {
    const { body, status } = apiErrorPayload(cause, 'Could not save challenge.');
    return NextResponse.json(body, { status });
  }
}
