-- External-benchmark ideology + viability columns for party-agnostic primary matching.
-- Centroids must come from research datasets (CES / MRP / DIME CFscores) — never in-app activity.

alter table public.primaries
  add column if not exists ideology_x double precision,
  add column if not exists ideology_y double precision,
  add column if not exists ideology_source text,
  add column if not exists electoral_viability_score double precision,
  add column if not exists incumbent_cfscore double precision,
  add column if not exists is_open_seat boolean not null default false,
  add column if not exists uncontested_last_cycle boolean not null default false,
  add column if not exists incumbent_drift boolean not null default false;

alter table public.primaries drop constraint if exists primaries_ideology_x_range;
alter table public.primaries
  add constraint primaries_ideology_x_range
  check (
    ideology_x is null
    or (ideology_x >= -1::double precision and ideology_x <= 1::double precision)
  );

alter table public.primaries drop constraint if exists primaries_ideology_y_range;
alter table public.primaries
  add constraint primaries_ideology_y_range
  check (
    ideology_y is null
    or (ideology_y >= -1::double precision and ideology_y <= 1::double precision)
  );

alter table public.primaries drop constraint if exists primaries_electoral_viability_range;
alter table public.primaries
  add constraint primaries_electoral_viability_range
  check (
    electoral_viability_score is null
    or (
      electoral_viability_score >= 0::double precision
      and electoral_viability_score <= 100::double precision
    )
  );

comment on column public.primaries.ideology_x is
  'Economic axis [-1,1]: -1 Redistribution / Public Investment → +1 Free-Market / Deregulation. External research only.';
comment on column public.primaries.ideology_y is
  'Social & Governance axis [-1,1]: -1 Progressive / Reformist → +1 Traditional / Institutional. External research only.';
comment on column public.primaries.ideology_source is
  'Provenance for centroids (e.g. dime_cfscore_1979_2024, ces_mrp_seed). Never in-app user activity.';
comment on column public.primaries.electoral_viability_score is
  '0–100 viability from turnout / competitiveness research — not Arena Rank.';
comment on column public.primaries.incumbent_cfscore is
  'Stanford DIME recipient.cfscore for the seat incumbent when available.';
comment on column public.primaries.is_open_seat is
  'Visual badge only — does not change match ranking.';
comment on column public.primaries.uncontested_last_cycle is
  'Visual badge only — does not change match ranking.';
comment on column public.primaries.incumbent_drift is
  'True when incumbent CFscore diverges from the district-party centroid. Badge only.';

-- Backfill ideology from existing research baselines where new columns are empty.
update public.primaries
set
  ideology_x = coalesce(ideology_x, baseline_x),
  ideology_y = coalesce(ideology_y, baseline_y),
  ideology_source = coalesce(ideology_source, 'legacy_baseline')
where ideology_x is null or ideology_y is null;

create index if not exists primaries_ideology_source_idx
  on public.primaries (ideology_source);

notify pgrst, 'reload schema';
