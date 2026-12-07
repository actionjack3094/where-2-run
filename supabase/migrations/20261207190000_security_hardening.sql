-- Security hardening: lock DEFINER execute rights, tighten matches writes,
-- pin search_path, and stop client self-promotion of role / is_verified.

-- ---------------------------------------------------------------------------
-- 1. Lock scoring / telemetry / cron SECURITY DEFINER functions
-- ---------------------------------------------------------------------------

do $$
declare
  fn record;
begin
  for fn in
    select p.oid::regprocedure as sig
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in (
        'apply_debate_elo',
        'aggregate_hourly_telemetry',
        'calculate_debate_winner',
        'complete_expired_debates',
        'debate_tally',
        'expire_and_judge_debates',
        'release_expired_arena_seats',
        'refresh_candidate_tiers',
        'spar_due_arena_bots',
        'freeze_due_primaries',
        'trigger_grade_debate',
        'lock_arbitration_elo',
        'handle_new_user'
      )
  loop
    execute format('revoke all on function %s from public', fn.sig);
    execute format('revoke execute on function %s from public, anon, authenticated', fn.sig);
    execute format('grant execute on function %s to service_role', fn.sig);
  end loop;
end $$;

grant execute on function public.handle_new_user() to postgres, service_role, supabase_auth_admin;

-- ---------------------------------------------------------------------------
-- 2. Tighten public.matches write surface
-- ---------------------------------------------------------------------------

do $$
begin
  if to_regclass('public.matches') is not null then
    alter table public.matches enable row level security;
    drop policy if exists "Allow public insert access" on public.matches;
    drop policy if exists matches_public_insert on public.matches;
    drop policy if exists matches_service_write on public.matches;
    create policy matches_service_write
      on public.matches
      for all
      to service_role
      using (true)
      with check (true);
    -- Keep public read if the legacy policy exists; otherwise create a read policy.
    drop policy if exists "Allow public read access" on public.matches;
    drop policy if exists matches_public_read on public.matches;
    create policy matches_public_read
      on public.matches
      for select
      to anon, authenticated
      using (true);
    revoke all on table public.matches from public, anon, authenticated;
    grant select on table public.matches to anon, authenticated;
    grant select, insert, update, delete on table public.matches to service_role;
  end if;

  if to_regclass('public.match_stats') is not null then
    alter table public.match_stats enable row level security;
    revoke all on table public.match_stats from public, anon, authenticated;
    grant select, insert, update, delete on table public.match_stats to service_role;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 3. Pin search_path on flagged / validator / trigger functions
-- ---------------------------------------------------------------------------

do $$
begin
  if to_regprocedure('public.block_locked_soapbox_change()') is not null then
    execute $fn$
      create or replace function public.block_locked_soapbox_change()
      returns trigger
      language plpgsql
      set search_path = public
      as $body$
      begin
        if old.locked_at is not null and (
          new.content is distinct from old.content
          or new.author_id is distinct from old.author_id
        ) then
          raise exception 'Locked soapbox posts cannot change.';
        end if;
        return new;
      end;
      $body$
    $fn$;
  end if;
exception
  when others then
    -- Keep going if the body shape differs; force search_path below.
    null;
end $$;

do $$
declare
  fn record;
begin
  for fn in
    select p.oid::regprocedure as sig
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in (
        'handle_new_user',
        'ideology_to_six_axis',
        'block_locked_soapbox_change',
        'candidate_key_policies_valid',
        'soapbox_tags_valid',
        'apply_debate_elo',
        'aggregate_hourly_telemetry',
        'calculate_debate_winner',
        'complete_expired_debates',
        'maintain_upvote_count',
        'update_prompt_upvote_count',
        'sync_prompt_upvote_count'
      )
  loop
    begin
      execute format('alter function %s set search_path = public', fn.sig);
    exception
      when undefined_function then null;
      when others then null;
    end;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 4. Safe signup defaults + block self-promotion
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists role text,
  add column if not exists is_verified boolean default false;

update public.profiles
set role = coalesce(nullif(btrim(role), ''), 'voter')
where role is null or btrim(role) = '';

alter table public.profiles
  alter column role set default 'voter',
  alter column is_verified set default false;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    email,
    full_name,
    display_name,
    role,
    is_verified,
    created_at,
    updated_at
  )
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'voter',
    false,
    now(),
    now()
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = coalesce(excluded.full_name, profiles.full_name),
    display_name = coalesce(profiles.display_name, excluded.display_name),
    role = coalesce(nullif(btrim(profiles.role), ''), 'voter'),
    is_verified = coalesce(profiles.is_verified, false),
    updated_at = now();
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.handle_new_user() to postgres, service_role, supabase_auth_admin;

create or replace function public.protect_profile_privilege_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE'
     and auth.uid() is not null
     and auth.uid() = old.id
     and current_setting('role', true) is distinct from 'service_role'
  then
    if new.role is distinct from old.role then
      raise exception 'Clients cannot change role.';
    end if;
    if new.is_verified is distinct from old.is_verified then
      raise exception 'Clients cannot change verification status.';
    end if;
    if to_jsonb(new) ? 'is_admin'
       and (to_jsonb(new) ->> 'is_admin') is distinct from (to_jsonb(old) ->> 'is_admin') then
      raise exception 'Clients cannot change admin status.';
    end if;
    if to_jsonb(new) ? 'candidate_tier'
       and (to_jsonb(new) ->> 'candidate_tier') is distinct from (to_jsonb(old) ->> 'candidate_tier') then
      raise exception 'Clients cannot change candidate tier.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_privilege_columns on public.profiles;
create trigger protect_profile_privilege_columns
  before update on public.profiles
  for each row
  execute function public.protect_profile_privilege_columns();

revoke all on function public.protect_profile_privilege_columns() from public, anon, authenticated;
grant execute on function public.protect_profile_privilege_columns() to service_role;

alter table public.profiles enable row level security;

drop policy if exists profiles_public_read on public.profiles;
create policy profiles_public_read
  on public.profiles
  for select
  to anon, authenticated
  using (true);

drop policy if exists profiles_update_own_safe on public.profiles;
create policy profiles_update_own_safe
  on public.profiles
  for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

revoke all on table public.profiles from public;
revoke insert, delete, truncate on table public.profiles from anon, authenticated;
grant select on table public.profiles to anon, authenticated;
grant select, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.profiles to service_role;

-- Legacy users table: stop self-setting is_verified via client UPDATE.
do $$
begin
  if to_regclass('public.users') is not null
     and exists (
       select 1 from information_schema.columns
       where table_schema = 'public' and table_name = 'users' and column_name = 'is_verified'
     )
  then
    revoke update (is_verified) on table public.users from authenticated;
  end if;
exception
  when undefined_column then null;
  when undefined_table then null;
  when others then null;
end $$;

-- ---------------------------------------------------------------------------
-- 5. Allow agenda prompt reports through flagged_content
-- ---------------------------------------------------------------------------

alter table public.flagged_content
  add column if not exists prompt_id uuid references public.community_prompts (id) on delete cascade;

alter table public.flagged_content
  alter column debate_id drop not null;

alter table public.flagged_content drop constraint if exists flagged_content_target_presence;
alter table public.flagged_content
  add constraint flagged_content_target_presence
  check (
    (debate_id is not null and prompt_id is null)
    or (debate_id is null and prompt_id is not null)
  );

create index if not exists flagged_content_prompt_idx
  on public.flagged_content (prompt_id, status)
  where prompt_id is not null;

notify pgrst, 'reload schema';
