-- General Election Outlook columns, progressive primary pools, and sample Austin seed.

alter table public.primaries
  add column if not exists partisan_lean text,
  add column if not exists incumbent_status text,
  add column if not exists general_outlook_tier text,
  add column if not exists general_win_range text,
  add column if not exists pool_total_cents integer not null default 0,
  add column if not exists pool_split_json jsonb not null default '{"1st": 60, "2nd": 25, "3rd": 15}'::jsonb;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'primaries_general_outlook_tier_check'
      and conrelid = 'public.primaries'::regclass
  ) then
    alter table public.primaries
      add constraint primaries_general_outlook_tier_check
      check (
        general_outlook_tier is null
        or general_outlook_tier in ('Longshot', 'Competitive', 'Strong Favorite')
      );
  end if;
end $$;

create table if not exists public.primary_pledges (
  id uuid primary key default gen_random_uuid(),
  primary_id uuid not null references public.primaries (id) on delete cascade,
  candidate_id uuid references public.profiles (id) on delete set null,
  donor_id uuid not null references auth.users (id) on delete cascade,
  donor_type text not null default 'individual'
    check (donor_type in ('individual', 'pac', 'civic_sponsor')),
  amount_cents integer not null check (amount_cents > 0),
  status text not null default 'pledged'
    check (status in ('pledged', 'released', 'refunded')),
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists primary_pledges_primary_id_idx
  on public.primary_pledges (primary_id);

create index if not exists primary_pledges_candidate_id_idx
  on public.primary_pledges (candidate_id);

create index if not exists primary_pledges_donor_id_idx
  on public.primary_pledges (donor_id);

create index if not exists primary_pledges_pool_idx
  on public.primary_pledges (primary_id)
  where candidate_id is null and status = 'pledged';

alter table public.primary_pledges enable row level security;

drop policy if exists primary_pledges_public_read on public.primary_pledges;
create policy primary_pledges_public_read
  on public.primary_pledges
  for select
  to anon, authenticated
  using (true);

drop policy if exists primary_pledges_authenticated_insert on public.primary_pledges;
create policy primary_pledges_authenticated_insert
  on public.primary_pledges
  for insert
  to authenticated
  with check (
    donor_id = auth.uid()
    and status = 'pledged'
    and amount_cents > 0
  );

drop policy if exists primary_pledges_no_client_update on public.primary_pledges;
create policy primary_pledges_no_client_update
  on public.primary_pledges
  for update
  to authenticated
  using (false);

drop policy if exists primary_pledges_no_client_delete on public.primary_pledges;
create policy primary_pledges_no_client_delete
  on public.primary_pledges
  for delete
  to authenticated
  using (false);

revoke all on table public.primary_pledges from public;
grant select on table public.primary_pledges to anon, authenticated;
grant insert on table public.primary_pledges to authenticated;
grant select, insert, update, delete on table public.primary_pledges to service_role;

create or replace function public.refresh_primary_pool_total()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_primary uuid;
begin
  target_primary := coalesce(new.primary_id, old.primary_id);
  update public.primaries p
  set pool_total_cents = coalesce((
    select sum(pp.amount_cents)::integer
    from public.primary_pledges pp
    where pp.primary_id = target_primary
      and pp.candidate_id is null
      and pp.status = 'pledged'
  ), 0)
  where p.id = target_primary;
  return coalesce(new, old);
end;
$$;

drop trigger if exists refresh_primary_pool_total on public.primary_pledges;
create trigger refresh_primary_pool_total
  after insert or update or delete on public.primary_pledges
  for each row
  execute function public.refresh_primary_pool_total();

revoke all on function public.refresh_primary_pool_total() from public, anon, authenticated;
grant execute on function public.refresh_primary_pool_total() to service_role;

-- Idempotent Austin-area outlook + pool seed (Dem / nonpartisan lanes used in demo).
update public.primaries
set
  partisan_lean = 'R+14',
  incumbent_status = 'Incumbent Running',
  general_outlook_tier = 'Longshot',
  general_win_range = '~10–20%',
  pool_split_json = '{"1st": 60, "2nd": 25, "3rd": 15}'::jsonb,
  filing_fee_cents = coalesce(filing_fee_cents, 312500)
where slug = 'tx-10-dem';

update public.primaries
set
  partisan_lean = 'R+14',
  incumbent_status = 'Incumbent Running',
  general_outlook_tier = 'Strong Favorite',
  general_win_range = '~75–85%',
  pool_split_json = '{"1st": 60, "2nd": 25, "3rd": 15}'::jsonb,
  filing_fee_cents = coalesce(filing_fee_cents, 312500)
where slug = 'tx-10-rep';

update public.primaries
set
  partisan_lean = 'R+10',
  incumbent_status = 'Incumbent Running',
  general_outlook_tier = 'Longshot',
  general_win_range = '~15–25%',
  pool_split_json = '{"1st": 60, "2nd": 25, "3rd": 15}'::jsonb,
  filing_fee_cents = coalesce(filing_fee_cents, 500000)
where slug = 'tx-senate-dem';

update public.primaries
set
  partisan_lean = 'R+10',
  incumbent_status = 'Incumbent Running',
  general_outlook_tier = 'Strong Favorite',
  general_win_range = '~75–85%',
  pool_split_json = '{"1st": 60, "2nd": 25, "3rd": 15}'::jsonb,
  filing_fee_cents = coalesce(filing_fee_cents, 500000)
where slug = 'tx-senate-rep';

update public.primaries
set
  partisan_lean = 'D+16',
  incumbent_status = 'Open Seat',
  general_outlook_tier = 'Strong Favorite',
  general_win_range = '~75–85%',
  pool_split_json = '{"1st": 60, "2nd": 25, "3rd": 15}'::jsonb,
  filing_fee_cents = coalesce(filing_fee_cents, 75000)
where slug = 'tx-hd-49-dem';

update public.primaries
set
  partisan_lean = 'D+16',
  incumbent_status = 'Open Seat',
  general_outlook_tier = 'Longshot',
  general_win_range = '~10–20%',
  pool_split_json = '{"1st": 60, "2nd": 25, "3rd": 15}'::jsonb,
  filing_fee_cents = coalesce(filing_fee_cents, 75000)
where slug = 'tx-hd-49-rep';

update public.primaries
set
  partisan_lean = 'Non-Partisan',
  incumbent_status = 'Open Seat',
  general_outlook_tier = 'Competitive',
  general_win_range = '~45–55%',
  pool_split_json = '{"1st": 60, "2nd": 25, "3rd": 15}'::jsonb,
  filing_fee_cents = coalesce(filing_fee_cents, 50000)
where slug in ('austin-council-d9-dem', 'austin-council-d9');

-- Sample progressive pool pledges when at least one auth user exists.
do $$
declare
  donor uuid;
  target record;
begin
  select id into donor from auth.users order by created_at nulls last limit 1;
  if donor is null then
    return;
  end if;

  for target in
    select id, slug from public.primaries
    where slug in ('tx-10-dem', 'tx-senate-dem', 'tx-hd-49-dem', 'austin-council-d9-dem', 'austin-council-d9')
  loop
    if target.slug = 'tx-10-dem' then
      insert into public.primary_pledges (primary_id, candidate_id, donor_id, donor_type, amount_cents, status)
      select target.id, null, donor, 'individual', 187500, 'pledged'
      where not exists (
        select 1 from public.primary_pledges
        where primary_id = target.id and candidate_id is null and amount_cents = 187500 and status = 'pledged'
      );
      insert into public.primary_pledges (primary_id, candidate_id, donor_id, donor_type, amount_cents, status)
      select target.id, null, donor, 'pac', 62500, 'pledged'
      where not exists (
        select 1 from public.primary_pledges
        where primary_id = target.id and candidate_id is null and amount_cents = 62500 and status = 'pledged'
      );
      insert into public.primary_pledges (primary_id, candidate_id, donor_id, donor_type, amount_cents, status)
      select target.id, null, donor, 'civic_sponsor', 31250, 'pledged'
      where not exists (
        select 1 from public.primary_pledges
        where primary_id = target.id and candidate_id is null and amount_cents = 31250 and status = 'pledged'
      );
    elsif target.slug = 'tx-senate-dem' then
      insert into public.primary_pledges (primary_id, candidate_id, donor_id, donor_type, amount_cents, status)
      select target.id, null, donor, 'individual', 250000, 'pledged'
      where not exists (
        select 1 from public.primary_pledges
        where primary_id = target.id and candidate_id is null and amount_cents = 250000 and status = 'pledged'
      );
      insert into public.primary_pledges (primary_id, candidate_id, donor_id, donor_type, amount_cents, status)
      select target.id, null, donor, 'pac', 100000, 'pledged'
      where not exists (
        select 1 from public.primary_pledges
        where primary_id = target.id and candidate_id is null and amount_cents = 100000 and status = 'pledged'
      );
      insert into public.primary_pledges (primary_id, candidate_id, donor_id, donor_type, amount_cents, status)
      select target.id, null, donor, 'civic_sponsor', 50000, 'pledged'
      where not exists (
        select 1 from public.primary_pledges
        where primary_id = target.id and candidate_id is null and amount_cents = 50000 and status = 'pledged'
      );
    elsif target.slug = 'tx-hd-49-dem' then
      insert into public.primary_pledges (primary_id, candidate_id, donor_id, donor_type, amount_cents, status)
      select target.id, null, donor, 'individual', 45000, 'pledged'
      where not exists (
        select 1 from public.primary_pledges
        where primary_id = target.id and candidate_id is null and amount_cents = 45000 and status = 'pledged'
      );
      insert into public.primary_pledges (primary_id, candidate_id, donor_id, donor_type, amount_cents, status)
      select target.id, null, donor, 'pac', 15000, 'pledged'
      where not exists (
        select 1 from public.primary_pledges
        where primary_id = target.id and candidate_id is null and amount_cents = 15000 and status = 'pledged'
      );
      insert into public.primary_pledges (primary_id, candidate_id, donor_id, donor_type, amount_cents, status)
      select target.id, null, donor, 'civic_sponsor', 7500, 'pledged'
      where not exists (
        select 1 from public.primary_pledges
        where primary_id = target.id and candidate_id is null and amount_cents = 7500 and status = 'pledged'
      );
    else
      insert into public.primary_pledges (primary_id, candidate_id, donor_id, donor_type, amount_cents, status)
      select target.id, null, donor, 'individual', 30000, 'pledged'
      where not exists (
        select 1 from public.primary_pledges
        where primary_id = target.id and candidate_id is null and amount_cents = 30000 and status = 'pledged'
      );
      insert into public.primary_pledges (primary_id, candidate_id, donor_id, donor_type, amount_cents, status)
      select target.id, null, donor, 'pac', 10000, 'pledged'
      where not exists (
        select 1 from public.primary_pledges
        where primary_id = target.id and candidate_id is null and amount_cents = 10000 and status = 'pledged'
      );
      insert into public.primary_pledges (primary_id, candidate_id, donor_id, donor_type, amount_cents, status)
      select target.id, null, donor, 'civic_sponsor', 5000, 'pledged'
      where not exists (
        select 1 from public.primary_pledges
        where primary_id = target.id and candidate_id is null and amount_cents = 5000 and status = 'pledged'
      );
    end if;
  end loop;
end $$;

-- Fallback pool totals when no auth donors exist yet.
update public.primaries
set pool_total_cents = greatest(pool_total_cents, 281250)
where slug = 'tx-10-dem' and pool_total_cents = 0;

update public.primaries
set pool_total_cents = greatest(pool_total_cents, 400000)
where slug = 'tx-senate-dem' and pool_total_cents = 0;

update public.primaries
set pool_total_cents = greatest(pool_total_cents, 67500)
where slug = 'tx-hd-49-dem' and pool_total_cents = 0;

update public.primaries
set pool_total_cents = greatest(pool_total_cents, 45000)
where slug in ('austin-council-d9-dem', 'austin-council-d9') and pool_total_cents = 0;
