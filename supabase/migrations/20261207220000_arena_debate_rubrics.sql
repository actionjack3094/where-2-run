-- Persist transparent civic rubric breakdowns on arena debates for Clash UI.

alter table public.arena_debates
  add column if not exists rubric_a jsonb,
  add column if not exists rubric_b jsonb,
  add column if not exists elo_delta_a integer,
  add column if not exists elo_delta_b integer;

comment on column public.arena_debates.rubric_a is
  'Civic rubric for candidate A: policy_specificity, prompt_directness, evidence_civic_tone, total.';
comment on column public.arena_debates.rubric_b is
  'Civic rubric for candidate B: policy_specificity, prompt_directness, evidence_civic_tone, total.';

-- Soft evaluations store that can reference arena debate ids (no FK to legacy debates).
create table if not exists public.civic_debate_evaluations (
  id uuid primary key default gen_random_uuid(),
  debate_id uuid not null,
  candidate_id uuid not null,
  policy_specificity integer not null check (policy_specificity between 0 and 40),
  prompt_directness integer not null check (prompt_directness between 0 and 35),
  evidence_civic_tone integer not null check (evidence_civic_tone between 0 and 25),
  total_score integer not null check (total_score between 0 and 100),
  source text not null default 'heuristic'
    check (source in ('openai', 'heuristic')),
  created_at timestamptz not null default timezone('utc'::text, now()),
  unique (debate_id, candidate_id)
);

create index if not exists civic_debate_evaluations_debate_idx
  on public.civic_debate_evaluations (debate_id);

alter table public.civic_debate_evaluations enable row level security;

drop policy if exists civic_debate_evaluations_public_read on public.civic_debate_evaluations;
create policy civic_debate_evaluations_public_read
  on public.civic_debate_evaluations
  for select
  to anon, authenticated
  using (true);

revoke all on table public.civic_debate_evaluations from public;
grant select on table public.civic_debate_evaluations to anon, authenticated;
grant select, insert, update, delete on table public.civic_debate_evaluations to service_role;

-- Allow service_role rubric columns on arena select for clash UI (scores stay separate).
-- client select already omits candidate_*_score; rubric_* is intentionally public.

alter table public.profiles
  add column if not exists district_code text;
