-- Migration: Agent API Keys (MCP)
-- Description: Personal keys that let a user's AI agent create private challenges through /api/mcp.
-- Only a SHA-256 hash of each key is stored and the functions hash the raw key themselves,
-- so a leaked hash is not a working credential. Agent calls go through SECURITY DEFINER functions,
-- so the app never needs the service-role key on this path.

-- 1. Create agent_api_keys table
create table if not exists public.agent_api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  key_prefix text not null check (char_length(key_prefix) between 4 and 16),
  key_hash text not null unique check (key_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);

create index if not exists idx_agent_api_keys_user
  on public.agent_api_keys (user_id, created_at desc);
create index if not exists idx_challenges_owner_created
  on public.challenges (owner_id, created_at desc);

-- 2. Enable Row Level Security
alter table public.agent_api_keys enable row level security;

create policy "Users can view their agent keys"
  on public.agent_api_keys for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Users can create their agent keys"
  on public.agent_api_keys for insert to authenticated
  with check (user_id = (select auth.uid()) and revoked_at is null);
create policy "Users can revoke their agent keys"
  on public.agent_api_keys for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and revoked_at is not null);

revoke all on public.agent_api_keys from anon, authenticated;
-- key_hash is never readable through the API.
grant select (id, user_id, name, key_prefix, created_at, last_used_at, revoked_at) on public.agent_api_keys to authenticated;
grant insert on public.agent_api_keys to authenticated;
-- Owners may only set revoked_at (never back to null); name, hash and owner stay fixed.
grant update (revoked_at) on public.agent_api_keys to authenticated;
grant all on public.agent_api_keys to service_role;

-- 3. At most 5 active keys per user (lock per user so parallel inserts cannot race past the limit)
create or replace function public.enforce_agent_key_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('agent_api_keys:' || new.user_id::text));
  if (select count(*) from public.agent_api_keys k
      where k.user_id = new.user_id and k.revoked_at is null) >= 5 then
    raise exception 'Agent key limit reached' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists agent_api_keys_limit on public.agent_api_keys;
create trigger agent_api_keys_limit
  before insert on public.agent_api_keys
  for each row execute function public.enforce_agent_key_limit();

-- 4. Resolve an active raw key to its owner. Records use at most once per minute.
create or replace function public.agent_key_owner(p_key text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key public.agent_api_keys%rowtype;
begin
  select * into v_key from public.agent_api_keys k
  where k.key_hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex') and k.revoked_at is null;

  if not found then
    return null;
  end if;

  if v_key.last_used_at is null or v_key.last_used_at < now() - interval '1 minute' then
    update public.agent_api_keys set last_used_at = now() where id = v_key.id;
  end if;

  return v_key.user_id;
end;
$$;

-- 5. Create a private challenge and its solution in one transaction for the key owner.
create or replace function public.agent_create_challenge(
  p_key text,
  p_title text,
  p_summary text,
  p_topic text,
  p_language text,
  p_track smallint,
  p_level smallint,
  p_challenge_type text,
  p_challenge jsonb,
  p_reason text,
  p_learning_goal text,
  p_reference_solution text,
  p_author_explanation text,
  p_source_urls jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_owner_name text;
  v_challenge_id uuid;
begin
  v_user_id := public.agent_key_owner(p_key);
  if v_user_id is null then
    raise exception 'Invalid agent key' using errcode = '28000';
  end if;

  -- Counts every challenge the user saved in the last hour; the lock stops parallel calls racing past it.
  perform pg_advisory_xact_lock(hashtext('agent_create_challenge:' || v_user_id::text));
  if (select count(*) from public.challenges c
      where c.owner_id = v_user_id and c.created_at > now() - interval '1 hour') >= 20 then
    raise exception 'Hourly challenge limit reached' using errcode = 'P0001';
  end if;

  select coalesce(nullif(left(trim(u.raw_user_meta_data ->> 'full_name'), 80), ''), 'KeepCoding developer')
    into v_owner_name
  from auth.users u where u.id = v_user_id;

  insert into public.challenges (
    owner_id, owner_name, title, summary, topic, language, track, level,
    challenge_type, visibility, challenge, reason, learning_goal
  ) values (
    v_user_id, coalesce(v_owner_name, 'KeepCoding developer'), p_title, p_summary, p_topic, p_language,
    p_track, p_level, p_challenge_type, 'private', p_challenge, p_reason, p_learning_goal
  )
  returning id into v_challenge_id;

  insert into public.challenge_solutions (challenge_id, reference_solution, author_explanation, source_urls)
  values (v_challenge_id, p_reference_solution, p_author_explanation, p_source_urls);

  return v_challenge_id;
end;
$$;

-- 6. List the key owner's challenges (metadata only, never solutions).
create or replace function public.agent_list_challenges(p_key text, p_limit integer default 20)
returns table (
  id uuid,
  title text,
  topic text,
  language text,
  track smallint,
  level smallint,
  challenge_type text,
  visibility text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
begin
  v_user_id := public.agent_key_owner(p_key);
  if v_user_id is null then
    raise exception 'Invalid agent key' using errcode = '28000';
  end if;

  return query
  select c.id, c.title, c.topic, c.language, c.track, c.level, c.challenge_type, c.visibility, c.created_at
  from public.challenges c
  where c.owner_id = v_user_id
  order by c.created_at desc
  limit least(greatest(coalesce(p_limit, 20), 1), 50);
end;
$$;

-- 7. Function access: the MCP route calls these with the publishable key and no session.
-- A caller must hold the raw key; the stored hash alone does not match.
revoke all on function public.enforce_agent_key_limit() from public, anon, authenticated;
revoke all on function public.agent_key_owner(text) from public;
revoke all on function public.agent_create_challenge(text, text, text, text, text, smallint, smallint, text, jsonb, text, text, text, text, jsonb) from public;
revoke all on function public.agent_list_challenges(text, integer) from public;
grant execute on function public.agent_key_owner(text) to anon, authenticated;
grant execute on function public.agent_create_challenge(text, text, text, text, text, smallint, smallint, text, jsonb, text, text, text, text, jsonb) to anon, authenticated;
grant execute on function public.agent_list_challenges(text, integer) to anon, authenticated;
