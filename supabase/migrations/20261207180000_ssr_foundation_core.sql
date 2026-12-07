-- SSR foundation: core arena tables and columns.
-- Idempotent against the richer existing platform schema.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  role text,
  is_verified boolean not null default false,
  district_code text,
  created_at timestamptz not null default timezone('utc'::text, now())
);

alter table public.profiles
  add column if not exists display_name text,
  add column if not exists role text,
  add column if not exists is_verified boolean default false,
  add column if not exists district_code text,
  add column if not exists created_at timestamptz default timezone('utc'::text, now());

create table if not exists public.primaries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text,
  level text,
  state text,
  filing_fee_cents integer,
  filing_deadline timestamptz,
  created_at timestamptz not null default timezone('utc'::text, now())
);

alter table public.primaries
  add column if not exists title text,
  add column if not exists level text,
  add column if not exists filing_fee_cents integer,
  add column if not exists filing_deadline timestamptz;

-- Keep title synced with office_name when the richer schema is present.
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'primaries'
      and column_name = 'office_name'
  ) then
    update public.primaries
    set title = coalesce(nullif(btrim(title), ''), office_name)
    where title is null or btrim(title) = '';
  end if;
end $$;

create table if not exists public.primary_standings (
  primary_id uuid not null references public.primaries (id) on delete cascade,
  candidate_id uuid not null references public.profiles (id) on delete cascade,
  arena_rank integer not null default 1000,
  match_score integer,
  tier text,
  primary key (primary_id, candidate_id)
);

alter table public.primary_standings
  add column if not exists candidate_id uuid,
  add column if not exists arena_rank integer default 1000,
  add column if not exists match_score integer,
  add column if not exists tier text;

-- Backfill candidate_id from user_id when the platform standing row shape is present.
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'primary_standings'
      and column_name = 'user_id'
  ) then
    update public.primary_standings
    set candidate_id = coalesce(candidate_id, user_id)
    where candidate_id is null and user_id is not null;
  end if;

  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'primary_standings'
      and column_name = 'elo'
  ) then
    update public.primary_standings
    set arena_rank = coalesce(arena_rank, elo, 1000);
  end if;
end $$;

create table if not exists public.debate_prompts (
  id uuid primary key default gen_random_uuid(),
  primary_id uuid not null references public.primaries (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  title text,
  content text,
  created_at timestamptz not null default timezone('utc'::text, now())
);

alter table public.debate_prompts
  add column if not exists title text,
  add column if not exists content text;

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'debate_prompts'
      and column_name = 'prompt_text'
  ) then
    update public.debate_prompts
    set title = coalesce(nullif(btrim(title), ''), left(prompt_text, 120)),
        content = coalesce(nullif(btrim(content), ''), prompt_text)
    where title is null or content is null;
  end if;
end $$;

create table if not exists public.arena_debates (
  id uuid primary key default gen_random_uuid(),
  primary_id uuid not null references public.primaries (id) on delete cascade,
  prompt_id uuid references public.debate_prompts (id) on delete set null,
  candidate_a_id uuid not null references public.profiles (id) on delete cascade,
  candidate_b_id uuid references public.profiles (id) on delete set null,
  status text not null default 'open_challenge',
  delta_ar integer,
  scored_at timestamptz,
  created_at timestamptz not null default timezone('utc'::text, now())
);

alter table public.arena_debates
  add column if not exists delta_ar integer,
  add column if not exists scored_at timestamptz;

alter table public.profiles enable row level security;
alter table public.primaries enable row level security;
alter table public.primary_standings enable row level security;
alter table public.debate_prompts enable row level security;
alter table public.arena_debates enable row level security;

drop policy if exists profiles_public_read on public.profiles;
create policy profiles_public_read
  on public.profiles
  for select
  to anon, authenticated
  using (true);

drop policy if exists primaries_public_read on public.primaries;
create policy primaries_public_read
  on public.primaries
  for select
  to anon, authenticated
  using (true);

drop policy if exists primary_standings_public_read on public.primary_standings;
create policy primary_standings_public_read
  on public.primary_standings
  for select
  to anon, authenticated
  using (true);

drop policy if exists debate_prompts_public_read on public.debate_prompts;
create policy debate_prompts_public_read
  on public.debate_prompts
  for select
  to anon, authenticated
  using (true);

drop policy if exists arena_debates_public_read on public.arena_debates;
create policy arena_debates_public_read
  on public.arena_debates
  for select
  to anon, authenticated
  using (true);

grant select on public.profiles, public.primaries, public.primary_standings, public.debate_prompts to anon, authenticated;
grant select on public.arena_debates to anon, authenticated;

notify pgrst, 'reload schema';
