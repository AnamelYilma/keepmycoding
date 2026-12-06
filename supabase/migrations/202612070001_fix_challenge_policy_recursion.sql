-- Migration: Fix challenge RLS recursion and invite checks
-- Description: "Invited users can read private challenges" (challenges -> challenge_access) and
-- "Authors can view members of their challenges" (challenge_access -> challenges) referenced each
-- other, so any authenticated select on challenges failed with 42P17 infinite recursion.
-- Two invite checks also compared challenge_access.challenge_id with itself or with challenge_access.id
-- because unqualified column names resolved to the inner table.
-- SECURITY DEFINER helpers read the other table without re-entering its policies.

-- 1. Helpers (run as owner, so they do not trigger RLS on the table they read)
create or replace function public.is_challenge_owner(p_challenge_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.challenges c
    where c.id = p_challenge_id and c.owner_id = (select auth.uid())
  );
$$;

create or replace function public.has_challenge_access(p_challenge_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.challenge_access ca
    where ca.challenge_id = p_challenge_id and ca.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_challenge_owner(uuid) from public, anon;
revoke all on function public.has_challenge_access(uuid) from public, anon;
grant execute on function public.is_challenge_owner(uuid) to authenticated;
grant execute on function public.has_challenge_access(uuid) to authenticated;

-- 2. Invited users read private challenges (was recursive and compared ca.challenge_id = ca.id)
drop policy if exists "Invited users can read private challenges" on public.challenges;
create policy "Invited users can read private challenges"
  on public.challenges for select to authenticated
  using (public.has_challenge_access(challenges.id));

-- 3. Authors see members of their challenges (was recursive)
drop policy if exists "Authors can view members of their challenges" on public.challenge_access;
create policy "Authors can view members of their challenges"
  on public.challenge_access for select to authenticated
  using (public.is_challenge_owner(challenge_access.challenge_id));

-- 4. Invited users start attempts only on the challenge they were invited to
-- (was ca.challenge_id = ca.challenge_id, which allowed attempts on any challenge)
drop policy if exists "Invited users can start attempts on private challenges" on public.challenge_attempts;
create policy "Invited users can start attempts on private challenges"
  on public.challenge_attempts for insert to authenticated
  with check (
    solver_id = (select auth.uid())
    and public.has_challenge_access(challenge_attempts.challenge_id)
  );
