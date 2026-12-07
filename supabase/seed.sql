-- Local development seed. Applied automatically by `supabase db reset`.
-- Stable UUIDs and ON CONFLICT make the script safe to re-run.
--
-- Six civic axes, each in [0, 1]:
--   1 climate      fossil expansion        → public renewables
--   2 healthcare   private markets         → single-payer
--   3 immigration  restriction             → pathway / expansion
--   4 economy      tax cuts / deregulation → labor & progressive tax
--   5 social       traditional defaults    → codified civil rights
--   6 safety       zero-tolerance patrol   → prevention / responders
--
-- public.candidates.ideology_vector and public.users.ideology_vector are
-- vector(10). Each row stores the onboarding expansion of that 6-axis quiz
-- (buildUserVector): climate, social, 1-immigration, 1-safety, healthcare,
-- social, 1-economy, 1-safety, (climate+economy)/2, economy.
-- public.elections.median_voter_vector and general_vector are vector(6).
-- primary_rep_vector and primary_dem_vector are the polarized primary
-- electorates on those same axes. elections.pvi_score is -1 (deep D) to
-- +1 (deep R): Cook points divided by 50, so D+24 is -0.48 and R+13 is +0.26.
-- districts.pvi_score stays in Cook points (D+24 is -24).
--
-- Dev sign-in for any seeded account: password `seed-local-dev`.

-- Drop the congressional district the electability migration inserts under a
-- random id, so the canonical House seat below is the only TX-37 row.
delete from public.elections e
using public.districts d
where e.district_id = d.id
  and d.name = 'Texas 37th Congressional District'
  and d.id <> 'd1570001-0037-4000-8000-000000000037';

delete from public.districts
where name = 'Texas 37th Congressional District'
  and id <> 'd1570001-0037-4000-8000-000000000037';

delete from public.elections e
using public.districts d
where e.district_id = d.id
  and d.name in (
    'U.S. House Texas District 10',
    'U.S. House Michigan District 7'
  )
  and d.id not in (
    'd1570001-0010-4000-8000-000000000010',
    'd1570001-0707-4000-8000-000000000707'
  );

delete from public.districts
where name in (
  'U.S. House Texas District 10',
  'U.S. House Michigan District 7'
)
  and id not in (
    'd1570001-0010-4000-8000-000000000010',
    'd1570001-0707-4000-8000-000000000707'
  );

delete from public.elections
where slug in (
  'tx-us-house-37-2026',
  'tx-us-house-10-2026',
  'mi-us-house-07-2026',
  'tx-state-senate-14-2026',
  'tx-austin-city-council-d9-2026'
);

insert into public.districts (
  id,
  name,
  level,
  pvi_score,
  historical_lean,
  median_ideology_vector,
  zip_code,
  state,
  ocd_id,
  updated_at
)
values
  (
    'd1570001-0037-4000-8000-000000000037',
    'U.S. House Texas District 37',
    'federal',
    -24,
    'Solid Blue',
    '[0.72,0.75,0.36,0.45,0.68,0.75,0.30,0.45,0.71,0.70]'::vector(10),
    '78701',
    'TX',
    'ocd-division/country:us/state:tx/cd:37',
    now()
  ),
  (
    'd1570001-0014-4000-8000-000000000014',
    'Texas State Senate District 14',
    'state',
    -22,
    'Solid Blue',
    '[0.70,0.73,0.40,0.48,0.66,0.73,0.32,0.48,0.69,0.68]'::vector(10),
    '78703',
    'TX',
    'ocd-division/country:us/state:tx/sldu:14',
    now()
  ),
  (
    'd1570001-0009-4000-8000-000000000009',
    'Austin City Council - District 9',
    'local',
    -15,
    'Solid Blue',
    '[0.80,0.82,0.42,0.34,0.69,0.82,0.26,0.34,0.77,0.74]'::vector(10),
    '78704',
    'TX',
    'ocd-division/country:us/state:tx/place:austin/council_district:9',
    now()
  ),
  (
    'd1570001-0010-4000-8000-000000000010',
    'U.S. House Texas District 10',
    'federal',
    13,
    'Solid Red',
    '[0.32,0.34,0.74,0.64,0.28,0.34,0.70,0.64,0.31,0.30]'::vector(10),
    '78602',
    'TX',
    'ocd-division/country:us/state:tx/cd:10',
    now()
  ),
  (
    'd1570001-0707-4000-8000-000000000707',
    'U.S. House Michigan District 7',
    'federal',
    2,
    'Toss-up',
    '[0.48,0.47,0.56,0.58,0.46,0.47,0.50,0.58,0.49,0.50]'::vector(10),
    '48933',
    'MI',
    'ocd-division/country:us/state:mi/cd:7',
    now()
  )
on conflict (id) do update
set
  name = excluded.name,
  level = excluded.level,
  pvi_score = excluded.pvi_score,
  historical_lean = excluded.historical_lean,
  median_ideology_vector = excluded.median_ideology_vector,
  zip_code = excluded.zip_code,
  state = excluded.state,
  ocd_id = excluded.ocd_id,
  updated_at = now();

insert into public.elections (
  id,
  slug,
  office_name,
  median_voter_vector,
  incumbent_name,
  filing_requirements,
  district_id,
  ocd_id,
  updated_at
)
values
  (
    'e1ec0001-0037-4000-8000-000000000037',
    'tx-us-house-37-2026',
    'U.S. House Texas District 37',
    '[0.72,0.68,0.64,0.70,0.75,0.55]'::vector(6),
    'Lloyd Doggett',
    jsonb_build_object(
      'jurisdiction', 'Texas 37th Congressional District',
      'office', 'U.S. House Texas District 37',
      'level', 'federal',
      'state', 'TX',
      'ocd_id', 'ocd-division/country:us/state:tx/cd:37',
      'filing_deadline', '2026-12-14',
      'residency_deadline', '2026-11-03',
      'residency', 'Must be an inhabitant of Texas when elected. U.S. citizen, at least 25 years old, and seven years a citizen.',
      'petition_signatures', 500,
      'filing_fee', '$3,125 statutory filing fee, or a nominating petition in lieu',
      'ballot_access', jsonb_build_array(
        'Confirm age, citizenship, and state inhabitancy for the U.S. House.',
        'File a Statement of Organization (FEC Form 1) before accepting contributions.',
        'File the application for a place on the ballot with the Texas Secretary of State by the federal deadline.',
        'Pay the filing fee or submit a valid petition in lieu.',
        'File FEC reports on the congressional calendar once the committee is organized.'
      ),
      'treasurer', jsonb_build_object(
        'form', 'FEC Form 1',
        'office', 'Federal Election Commission',
        'notes', 'A principal campaign committee must file Form 1 before it accepts contributions or makes expenditures.',
        'steps', jsonb_build_array(
          'Designate a campaign treasurer and a committee depository.',
          'Complete FEC Form 1 with the candidate, treasurer, and bank.',
          'File the original with the Federal Election Commission.',
          'File an amended Form 1 before changing treasurer or bank.',
          'Do not accept contributions until the statement is on file.'
        )
      )
    ),
    'd1570001-0037-4000-8000-000000000037',
    'ocd-division/country:us/state:tx/cd:37',
    now()
  ),
  (
    'e1ec0001-0014-4000-8000-000000000014',
    'tx-state-senate-14-2026',
    'Texas State Senate District 14',
    '[0.70,0.66,0.60,0.68,0.73,0.52]'::vector(6),
    'Sarah Eckhardt',
    jsonb_build_object(
      'jurisdiction', 'Texas State Senate District 14',
      'office', 'Texas State Senate District 14',
      'level', 'state',
      'state', 'TX',
      'ocd_id', 'ocd-division/country:us/state:tx/sldu:14',
      'filing_deadline', '2026-12-14',
      'residency_deadline', '2026-11-03',
      'residency', 'Must have been a resident of Texas for 5 years and of District 14 for 12 months before election day. At least 26 years old.',
      'petition_signatures', 500,
      'filing_fee', '$1,250 statutory filing fee, or a petition in lieu',
      'ballot_access', jsonb_build_array(
        'Confirm the age and district residency tests for the Texas Senate.',
        'Appoint a campaign treasurer (Form CTA) before accepting contributions.',
        'File an application for a place on the ballot with the Texas Secretary of State.',
        'Pay the filing fee or submit a valid nominating petition in lieu.',
        'Keep Texas Ethics Commission reports current through the calendar.'
      ),
      'treasurer', jsonb_build_object(
        'form', 'Form CTA',
        'office', 'Texas Ethics Commission',
        'notes', 'Texas Election Code ch. 252. A candidate may not accept political contributions until the treasurer appointment is filed.',
        'steps', jsonb_build_array(
          'Choose a campaign treasurer who will sign finance reports.',
          'Complete Form CTA for Texas State Senate District 14.',
          'Candidate and treasurer both sign.',
          'File the original with the Texas Ethics Commission.',
          'File Form ACTA before replacing a treasurer.'
        )
      )
    ),
    'd1570001-0014-4000-8000-000000000014',
    'ocd-division/country:us/state:tx/sldu:14',
    now()
  ),
  (
    'e1ec0001-0009-4000-8000-000000000009',
    'tx-austin-city-council-d9-2026',
    'Austin City Council District 9',
    '[0.80,0.69,0.58,0.74,0.82,0.66]'::vector(6),
    'Zohaib Qadri',
    jsonb_build_object(
      'jurisdiction', 'Austin, Texas',
      'office', 'City Council District 9',
      'level', 'local',
      'state', 'TX',
      'ocd_id', 'ocd-division/country:us/state:tx/place:austin/council_district:9',
      'filing_deadline', '2026-08-17',
      'residency_deadline', '2026-05-01',
      'residency', 'Must reside in Austin City Council District 9 and be a qualified voter of the city.',
      'petition_signatures', 25,
      'filing_fee', 'Filing fee set by ordinance, or a nominating petition in lieu',
      'ballot_access', jsonb_build_array(
        'Be a U.S. citizen, 18 or older, and a qualified voter of the City of Austin.',
        'Reside in Council District 9 when filing and through the term.',
        'File an Application for a Place on the Ballot with the City Clerk.',
        'Pay the filing fee or submit a nominating petition of registered voters in the district.',
        'Keep a campaign treasurer appointment on file before accepting any contribution.'
      ),
      'treasurer', jsonb_build_object(
        'form', 'Form CTA (Appointment of a Campaign Treasurer by a Candidate)',
        'office', 'Texas Ethics Commission, with a copy to the Austin City Clerk',
        'notes', 'Texas Election Code ch. 252. Do not accept contributions until the treasurer appointment is filed.',
        'steps', jsonb_build_array(
          'Select a campaign treasurer.',
          'Complete Form CTA for Austin City Council District 9.',
          'Candidate and treasurer both sign.',
          'File the original with the Texas Ethics Commission and a copy with the Austin City Clerk.',
          'File Form ACTA before replacing a treasurer.'
        )
      )
    ),
    'd1570001-0009-4000-8000-000000000009',
    'ocd-division/country:us/state:tx/place:austin/council_district:9',
    now()
  )
on conflict (id) do update
set
  slug = excluded.slug,
  office_name = excluded.office_name,
  median_voter_vector = excluded.median_voter_vector,
  incumbent_name = excluded.incumbent_name,
  filing_requirements = excluded.filing_requirements,
  district_id = excluded.district_id,
  ocd_id = excluded.ocd_id,
  updated_at = now();

-- Primary lanes sit further toward each pole than the general electorate.
-- pvi_score is Cook points / 50: TX-37 D+24, TX-10 R+13, MI-07 R+2.
update public.elections as e
set
  primary_rep_vector = v.primary_rep_vector,
  primary_dem_vector = v.primary_dem_vector,
  general_vector = v.general_vector,
  pvi_score = v.pvi_score,
  updated_at = now()
from (
  values
    (
      'e1ec0001-0037-4000-8000-000000000037'::uuid,
      '[0.22,0.20,0.16,0.18,0.24,0.26]'::vector(6),
      '[0.90,0.88,0.82,0.86,0.92,0.74]'::vector(6),
      '[0.72,0.68,0.64,0.70,0.75,0.55]'::vector(6),
      -0.48::double precision
    ),
    (
      'e1ec0001-0014-4000-8000-000000000014'::uuid,
      '[0.24,0.22,0.18,0.20,0.26,0.28]'::vector(6),
      '[0.88,0.86,0.80,0.84,0.90,0.70]'::vector(6),
      '[0.70,0.66,0.60,0.68,0.73,0.52]'::vector(6),
      -0.44::double precision
    ),
    (
      'e1ec0001-0009-4000-8000-000000000009'::uuid,
      '[0.26,0.22,0.18,0.20,0.28,0.30]'::vector(6),
      '[0.92,0.86,0.78,0.88,0.94,0.76]'::vector(6),
      '[0.80,0.69,0.58,0.74,0.82,0.66]'::vector(6),
      -0.40::double precision
    )
) as v(id, primary_rep_vector, primary_dem_vector, general_vector, pvi_score)
where e.id = v.id;

insert into public.elections (
  id,
  slug,
  office_name,
  median_voter_vector,
  incumbent_name,
  filing_requirements,
  district_id,
  ocd_id,
  primary_rep_vector,
  primary_dem_vector,
  general_vector,
  pvi_score,
  updated_at
)
values
  (
    'e1ec0001-0010-4000-8000-000000000010',
    'tx-us-house-10-2026',
    'U.S. House Texas District 10',
    '[0.32,0.28,0.26,0.30,0.34,0.36]'::vector(6),
    'Michael McCaul',
    jsonb_build_object(
      'jurisdiction', 'Texas 10th Congressional District',
      'office', 'U.S. House Texas District 10',
      'level', 'federal',
      'state', 'TX',
      'ocd_id', 'ocd-division/country:us/state:tx/cd:10',
      'filing_deadline', '2026-12-14',
      'residency_deadline', '2026-11-03',
      'residency', 'Must be an inhabitant of Texas when elected. U.S. citizen, at least 25 years old, and seven years a citizen.',
      'petition_signatures', 500,
      'filing_fee', '$3,125 statutory filing fee, or a nominating petition in lieu',
      'ballot_access', jsonb_build_array(
        'Confirm age, citizenship, and state inhabitancy for the U.S. House.',
        'File a Statement of Organization (FEC Form 1) before accepting contributions.',
        'File the application for a place on the ballot with the Texas Secretary of State by the federal deadline.',
        'Pay the filing fee or submit a valid petition in lieu.',
        'File FEC reports on the congressional calendar once the committee is organized.'
      ),
      'treasurer', jsonb_build_object(
        'form', 'FEC Form 1',
        'office', 'Federal Election Commission',
        'notes', 'A principal campaign committee must file Form 1 before it accepts contributions or makes expenditures.',
        'steps', jsonb_build_array(
          'Designate a campaign treasurer and a committee depository.',
          'Complete FEC Form 1 with the candidate, treasurer, and bank.',
          'File the original with the Federal Election Commission.',
          'File an amended Form 1 before changing treasurer or bank.',
          'Do not accept contributions until the statement is on file.'
        )
      )
    ),
    'd1570001-0010-4000-8000-000000000010',
    'ocd-division/country:us/state:tx/cd:10',
    '[0.10,0.12,0.08,0.10,0.14,0.16]'::vector(6),
    '[0.80,0.78,0.74,0.76,0.82,0.68]'::vector(6),
    '[0.32,0.28,0.26,0.30,0.34,0.36]'::vector(6),
    0.26,
    now()
  ),
  (
    'e1ec0001-0707-4000-8000-000000000707',
    'mi-us-house-07-2026',
    'U.S. House Michigan District 7',
    '[0.48,0.46,0.44,0.50,0.47,0.42]'::vector(6),
    null,
    jsonb_build_object(
      'jurisdiction', 'Michigan 7th Congressional District',
      'office', 'U.S. House Michigan District 7',
      'level', 'federal',
      'state', 'MI',
      'ocd_id', 'ocd-division/country:us/state:mi/cd:7',
      'filing_deadline', '2026-04-21',
      'residency_deadline', '2026-11-03',
      'residency', 'Must be an inhabitant of Michigan when elected. U.S. citizen, at least 25 years old, and seven years a citizen. Open seat.',
      'petition_signatures', 1000,
      'filing_fee', 'Partisan nominating petition filed with the Michigan Bureau of Elections',
      'ballot_access', jsonb_build_array(
        'Confirm age, citizenship, and state inhabitancy for the U.S. House.',
        'File a Statement of Organization (FEC Form 1) before accepting contributions.',
        'File an Affidavit of Identity with the Michigan Bureau of Elections.',
        'Submit a partisan nominating petition of registered voters in the district.',
        'File FEC reports on the congressional calendar once the committee is organized.'
      ),
      'treasurer', jsonb_build_object(
        'form', 'FEC Form 1',
        'office', 'Federal Election Commission',
        'notes', 'A principal campaign committee must file Form 1 before it accepts contributions or makes expenditures.',
        'steps', jsonb_build_array(
          'Designate a campaign treasurer and a committee depository.',
          'Complete FEC Form 1 with the candidate, treasurer, and bank.',
          'File the original with the Federal Election Commission.',
          'File an amended Form 1 before changing treasurer or bank.',
          'Do not accept contributions until the statement is on file.'
        )
      )
    ),
    'd1570001-0707-4000-8000-000000000707',
    'ocd-division/country:us/state:mi/cd:7',
    '[0.14,0.16,0.12,0.18,0.20,0.22]'::vector(6),
    '[0.76,0.80,0.70,0.84,0.78,0.72]'::vector(6),
    '[0.48,0.46,0.44,0.50,0.47,0.42]'::vector(6),
    0.04,
    now()
  )
on conflict (id) do update
set
  slug = excluded.slug,
  office_name = excluded.office_name,
  median_voter_vector = excluded.median_voter_vector,
  incumbent_name = excluded.incumbent_name,
  filing_requirements = excluded.filing_requirements,
  district_id = excluded.district_id,
  ocd_id = excluded.ocd_id,
  primary_rep_vector = excluded.primary_rep_vector,
  primary_dem_vector = excluded.primary_dem_vector,
  general_vector = excluded.general_vector,
  pvi_score = excluded.pvi_score,
  updated_at = now();

-- Statutory residency windows for the eligibility roadmap.
-- Federal House: inhabitant of the state when elected (0 days before election day).
-- Texas Senate: one year in the district before election day.
-- Austin council: six-month district residency estimate.
update public.elections
set
  election_date = date '2026-11-03',
  residency_requirement_days = case slug
    when 'tx-state-senate-14-2026' then 365
    when 'tx-austin-city-council-d9-2026' then 180
    else 0
  end,
  updated_at = now()
where slug in (
  'tx-us-house-37-2026',
  'tx-state-senate-14-2026',
  'tx-austin-city-council-d9-2026',
  'tx-us-house-10-2026',
  'mi-us-house-07-2026'
);

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token,
  is_sso_user,
  is_anonymous
)
values
  (
    '00000000-0000-0000-0000-000000000000',
    'c0a1d001-0001-4000-8000-000000000001',
    'authenticated',
    'authenticated',
    'maya.chen@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Maya Chen"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'c0a1d001-0002-4000-8000-000000000002',
    'authenticated',
    'authenticated',
    'grant.holloway@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Grant Holloway"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'c0a1d001-0003-4000-8000-000000000003',
    'authenticated',
    'authenticated',
    'elena.vasquez@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Elena Vasquez"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'c0a1d001-0004-4000-8000-000000000004',
    'authenticated',
    'authenticated',
    'marcus.webb@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Marcus Webb"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'c0a1d001-0005-4000-8000-000000000005',
    'authenticated',
    'authenticated',
    'priya.nair@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Priya Nair"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'a07e0001-0001-4000-8000-000000000001',
    'authenticated',
    'authenticated',
    'jordan.hale@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Jordan Hale"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'a07e0001-0002-4000-8000-000000000002',
    'authenticated',
    'authenticated',
    'sam.okonkwo@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Sam Okonkwo"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'a07e0001-0003-4000-8000-000000000003',
    'authenticated',
    'authenticated',
    'riley.cho@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Riley Cho"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  )
on conflict (id) do nothing;

insert into auth.identities (
  id,
  user_id,
  identity_data,
  provider,
  provider_id,
  last_sign_in_at,
  created_at,
  updated_at
)
values
  (
    'c0a1d001-0001-4000-8000-000000000001',
    'c0a1d001-0001-4000-8000-000000000001',
    '{"sub":"c0a1d001-0001-4000-8000-000000000001","email":"maya.chen@seed.where2run.local"}'::jsonb,
    'email',
    'maya.chen@seed.where2run.local',
    now(),
    now(),
    now()
  ),
  (
    'c0a1d001-0002-4000-8000-000000000002',
    'c0a1d001-0002-4000-8000-000000000002',
    '{"sub":"c0a1d001-0002-4000-8000-000000000002","email":"grant.holloway@seed.where2run.local"}'::jsonb,
    'email',
    'grant.holloway@seed.where2run.local',
    now(),
    now(),
    now()
  ),
  (
    'c0a1d001-0003-4000-8000-000000000003',
    'c0a1d001-0003-4000-8000-000000000003',
    '{"sub":"c0a1d001-0003-4000-8000-000000000003","email":"elena.vasquez@seed.where2run.local"}'::jsonb,
    'email',
    'elena.vasquez@seed.where2run.local',
    now(),
    now(),
    now()
  ),
  (
    'c0a1d001-0004-4000-8000-000000000004',
    'c0a1d001-0004-4000-8000-000000000004',
    '{"sub":"c0a1d001-0004-4000-8000-000000000004","email":"marcus.webb@seed.where2run.local"}'::jsonb,
    'email',
    'marcus.webb@seed.where2run.local',
    now(),
    now(),
    now()
  ),
  (
    'c0a1d001-0005-4000-8000-000000000005',
    'c0a1d001-0005-4000-8000-000000000005',
    '{"sub":"c0a1d001-0005-4000-8000-000000000005","email":"priya.nair@seed.where2run.local"}'::jsonb,
    'email',
    'priya.nair@seed.where2run.local',
    now(),
    now(),
    now()
  ),
  (
    'a07e0001-0001-4000-8000-000000000001',
    'a07e0001-0001-4000-8000-000000000001',
    '{"sub":"a07e0001-0001-4000-8000-000000000001","email":"jordan.hale@seed.where2run.local"}'::jsonb,
    'email',
    'jordan.hale@seed.where2run.local',
    now(),
    now(),
    now()
  ),
  (
    'a07e0001-0002-4000-8000-000000000002',
    'a07e0001-0002-4000-8000-000000000002',
    '{"sub":"a07e0001-0002-4000-8000-000000000002","email":"sam.okonkwo@seed.where2run.local"}'::jsonb,
    'email',
    'sam.okonkwo@seed.where2run.local',
    now(),
    now(),
    now()
  ),
  (
    'a07e0001-0003-4000-8000-000000000003',
    'a07e0001-0003-4000-8000-000000000003',
    '{"sub":"a07e0001-0003-4000-8000-000000000003","email":"riley.cho@seed.where2run.local"}'::jsonb,
    'email',
    'riley.cho@seed.where2run.local',
    now(),
    now(),
    now()
  )
on conflict (id) do nothing;

insert into public.users (
  id,
  username,
  ideology_vector,
  target_district_id,
  residency_state,
  residency_zip,
  ocd_identifiers,
  tier_2_verified,
  is_verified,
  is_eligible_federal,
  is_eligible_local,
  verification_tier,
  elo_rating,
  updated_at
)
values
  -- 6-axis [0.84, 0.71, 0.62, 0.79, 0.81, 0.73]. Austin City Council D9.
  (
    'c0a1d001-0001-4000-8000-000000000001',
    'seed-maya-chen',
    '[0.84,0.81,0.38,0.27,0.71,0.81,0.21,0.27,0.815,0.79]'::vector(10),
    'd1570001-0009-4000-8000-000000000009',
    'TX',
    '78704',
    array[
      'ocd-division/country:us',
      'ocd-division/country:us/state:tx',
      'ocd-division/country:us/state:tx/place:austin',
      'ocd-division/country:us/state:tx/place:austin/council_district:9'
    ]::text[],
    true,
    true,
    true,
    true,
    'candidate_verified',
    1512,
    now()
  ),
  -- 6-axis [0.28, 0.22, 0.55, 0.18, 0.48, 0.31]. Same council seat, market-liberal.
  (
    'c0a1d001-0002-4000-8000-000000000002',
    'seed-grant-holloway',
    '[0.28,0.48,0.45,0.69,0.22,0.48,0.82,0.69,0.23,0.18]'::vector(10),
    'd1570001-0009-4000-8000-000000000009',
    'TX',
    '78704',
    array[
      'ocd-division/country:us',
      'ocd-division/country:us/state:tx',
      'ocd-division/country:us/state:tx/place:austin',
      'ocd-division/country:us/state:tx/place:austin/council_district:9'
    ]::text[],
    true,
    true,
    true,
    true,
    'candidate_verified',
    1284,
    now()
  ),
  -- 6-axis [0.76, 0.88, 0.81, 0.91, 0.86, 0.69]. Texas Senate 14.
  (
    'c0a1d001-0003-4000-8000-000000000003',
    'seed-elena-vasquez',
    '[0.76,0.86,0.19,0.31,0.88,0.86,0.09,0.31,0.835,0.91]'::vector(10),
    'd1570001-0014-4000-8000-000000000014',
    'TX',
    '78703',
    array[
      'ocd-division/country:us',
      'ocd-division/country:us/state:tx',
      'ocd-division/country:us/state:tx/sldu:14'
    ]::text[],
    true,
    true,
    true,
    false,
    'candidate_verified',
    1640,
    now()
  ),
  -- 6-axis [0.18, 0.24, 0.15, 0.21, 0.16, 0.12]. Same senate seat, restrictionist.
  (
    'c0a1d001-0004-4000-8000-000000000004',
    'seed-marcus-webb',
    '[0.18,0.16,0.85,0.88,0.24,0.16,0.79,0.88,0.195,0.21]'::vector(10),
    'd1570001-0014-4000-8000-000000000014',
    'TX',
    '78703',
    array[
      'ocd-division/country:us',
      'ocd-division/country:us/state:tx',
      'ocd-division/country:us/state:tx/sldu:14'
    ]::text[],
    true,
    true,
    true,
    false,
    'candidate_verified',
    1435,
    now()
  ),
  -- 6-axis [0.47, 0.19, 0.72, 0.14, 0.66, 0.78]. U.S. House TX-37.
  (
    'c0a1d001-0005-4000-8000-000000000005',
    'seed-priya-nair',
    '[0.47,0.66,0.28,0.22,0.19,0.66,0.86,0.22,0.305,0.14]'::vector(10),
    'd1570001-0037-4000-8000-000000000037',
    'TX',
    '78701',
    array[
      'ocd-division/country:us',
      'ocd-division/country:us/state:tx',
      'ocd-division/country:us/state:tx/cd:37'
    ]::text[],
    true,
    true,
    true,
    false,
    'candidate_verified',
    1368,
    now()
  ),
  (
    'a07e0001-0001-4000-8000-000000000001',
    'seed-jordan-hale',
    null,
    null,
    'TX',
    '78704',
    array[
      'ocd-division/country:us',
      'ocd-division/country:us/state:tx',
      'ocd-division/country:us/state:tx/place:austin',
      'ocd-division/country:us/state:tx/place:austin/council_district:9'
    ]::text[],
    true,
    true,
    true,
    true,
    'voter_verified',
    1200,
    now()
  ),
  (
    'a07e0001-0002-4000-8000-000000000002',
    'seed-sam-okonkwo',
    null,
    null,
    'TX',
    '78703',
    array[
      'ocd-division/country:us',
      'ocd-division/country:us/state:tx',
      'ocd-division/country:us/state:tx/sldu:14'
    ]::text[],
    true,
    true,
    true,
    false,
    'voter_verified',
    1200,
    now()
  ),
  (
    'a07e0001-0003-4000-8000-000000000003',
    'seed-riley-cho',
    null,
    null,
    'TX',
    '78704',
    array[
      'ocd-division/country:us',
      'ocd-division/country:us/state:tx',
      'ocd-division/country:us/state:tx/place:austin',
      'ocd-division/country:us/state:tx/place:austin/council_district:9'
    ]::text[],
    true,
    true,
    true,
    true,
    'voter_verified',
    1200,
    now()
  )
on conflict (id) do update
set
  username = excluded.username,
  ideology_vector = excluded.ideology_vector,
  target_district_id = excluded.target_district_id,
  residency_state = excluded.residency_state,
  residency_zip = excluded.residency_zip,
  ocd_identifiers = excluded.ocd_identifiers,
  tier_2_verified = excluded.tier_2_verified,
  is_verified = excluded.is_verified,
  is_eligible_federal = excluded.is_eligible_federal,
  is_eligible_local = excluded.is_eligible_local,
  verification_tier = excluded.verification_tier,
  elo_rating = excluded.elo_rating,
  updated_at = now();

insert into public.candidates (
  id,
  display_name,
  office_sought,
  bio,
  residency_state,
  ideology_vector,
  pac_agreement_accepted,
  pac_agreement_accepted_at,
  onboarding_completed,
  updated_at
)
values
  (
    'c0a1d001-0001-4000-8000-000000000001',
    'Maya Chen',
    'Austin City Council District 9',
    'Labor organizer for Austin District 9. Public renewables, stronger unions, and a shift from patrol to responders.',
    'TX',
    '[0.84,0.81,0.38,0.27,0.71,0.81,0.21,0.27,0.815,0.79]'::vector(10),
    true,
    now(),
    true,
    now()
  ),
  (
    'c0a1d001-0002-4000-8000-000000000002',
    'Grant Holloway',
    'Austin City Council District 9',
    'Market-liberal for Austin District 9. Price signals, a lighter city code, and private health coverage.',
    'TX',
    '[0.28,0.48,0.45,0.69,0.22,0.48,0.82,0.69,0.23,0.18]'::vector(10),
    true,
    now(),
    true,
    now()
  ),
  (
    'c0a1d001-0003-4000-8000-000000000003',
    'Elena Vasquez',
    'Texas State Senate District 14',
    'Social democrat for Senate District 14. Single-payer, school finance, and a broad pathway to citizenship.',
    'TX',
    '[0.76,0.86,0.19,0.31,0.88,0.86,0.09,0.31,0.835,0.91]'::vector(10),
    true,
    now(),
    true,
    now()
  ),
  (
    'c0a1d001-0004-4000-8000-000000000004',
    'Marcus Webb',
    'Texas State Senate District 14',
    'Restrictionist for Senate District 14. Tax cuts, traditional defaults, and zero-tolerance enforcement.',
    'TX',
    '[0.18,0.16,0.85,0.88,0.24,0.16,0.79,0.88,0.195,0.21]'::vector(10),
    true,
    now(),
    true,
    now()
  ),
  (
    'c0a1d001-0005-4000-8000-000000000005',
    'Priya Nair',
    'U.S. House Texas District 37',
    'Libertarian for Texas 37. Open admissions, low taxes, civil liberties, and prevention over patrol.',
    'TX',
    '[0.47,0.66,0.28,0.22,0.19,0.66,0.86,0.22,0.305,0.14]'::vector(10),
    true,
    now(),
    true,
    now()
  )
on conflict (id) do update
set
  display_name = excluded.display_name,
  office_sought = excluded.office_sought,
  bio = excluded.bio,
  residency_state = excluded.residency_state,
  ideology_vector = excluded.ideology_vector,
  pac_agreement_accepted = excluded.pac_agreement_accepted,
  pac_agreement_accepted_at = excluded.pac_agreement_accepted_at,
  onboarding_completed = excluded.onboarding_completed,
  updated_at = now();

insert into public.debates (
  id,
  district_id,
  election_id,
  topic,
  candidate_a_id,
  candidate_b_id,
  status,
  current_round,
  expires_at
)
values
  (
    'deba0001-0001-4000-8000-000000000001',
    'd1570001-0009-4000-8000-000000000009',
    'e1ec0001-0009-4000-8000-000000000009',
    'Should Austin upzone District 9 corridors and fund the I-35 cap with a public bond?',
    'c0a1d001-0001-4000-8000-000000000001',
    'c0a1d001-0002-4000-8000-000000000002',
    'active',
    2,
    now() + interval '5 days'
  ),
  (
    'deba0001-0002-4000-8000-000000000002',
    'd1570001-0009-4000-8000-000000000009',
    'e1ec0001-0009-4000-8000-000000000009',
    'Should District 9 shift police overtime into mental-health response teams?',
    'c0a1d001-0001-4000-8000-000000000001',
    'c0a1d001-0002-4000-8000-000000000002',
    'active',
    2,
    now() + interval '5 days'
  ),
  (
    'deba0001-0003-4000-8000-000000000003',
    'd1570001-0014-4000-8000-000000000014',
    'e1ec0001-0014-4000-8000-000000000014',
    'Should Texas raise the basic allotment and recapture less from Austin ISD?',
    'c0a1d001-0003-4000-8000-000000000003',
    'c0a1d001-0004-4000-8000-000000000004',
    'active',
    2,
    now() + interval '5 days'
  ),
  (
    'deba0001-0004-4000-8000-000000000004',
    'd1570001-0037-4000-8000-000000000037',
    'e1ec0001-0037-4000-8000-000000000037',
    'Should Congress speed interstate transmission lines across the Texas grid?',
    'c0a1d001-0005-4000-8000-000000000005',
    null,
    'matching',
    1,
    now() + interval '5 days'
  )
on conflict (id) do update
set
  district_id = excluded.district_id,
  election_id = excluded.election_id,
  topic = excluded.topic,
  candidate_a_id = excluded.candidate_a_id,
  candidate_b_id = excluded.candidate_b_id,
  status = excluded.status,
  current_round = excluded.current_round,
  expires_at = excluded.expires_at;

alter table public.arguments disable trigger grade_debate_on_argument_insert;

insert into public.arguments (
  id,
  debate_id,
  author_id,
  round_number,
  content,
  consistency_score,
  consistency_critique,
  graded_at
)
values
  (
    'a4960001-0001-4000-8000-000000000001',
    'deba0001-0001-4000-8000-000000000001',
    'c0a1d001-0001-4000-8000-000000000001',
    1,
    'District 9 is short on homes people who work here can afford. I would upzone the corridors along Airport, Lamar, and Riverside, and pair that with a bond for the I-35 cap so the deck is a park and not a private podium. The bond is a public build, paid back by the tax base the new homes create. Leaving the code frozen just bids up the houses that already exist.',
    86,
    'Stays on housing supply and the public cap. Does not wander into unrelated axes.',
    now()
  ),
  (
    'a4960001-0002-4000-8000-000000000002',
    'deba0001-0001-4000-8000-000000000001',
    'c0a1d001-0002-4000-8000-000000000002',
    1,
    'The corridor upzone is the right deregulation. A new city bond is not. Austin already carries transportation debt, and a cap deck does not need a public developer. Let the code allow more homes by right, skip the bond, and leave the cap to whatever private capital will actually finance. Price signals will fill the lots faster than another election.',
    81,
    'Agrees on upzoning and rejects the bond. Consistent market-liberal line.',
    now()
  ),
  (
    'a4960001-0003-4000-8000-000000000003',
    'deba0001-0002-4000-8000-000000000002',
    'c0a1d001-0001-4000-8000-000000000001',
    1,
    'Most overtime calls in District 9 are welfare checks and people in crisis, not pursuits. I would move a defined slice of APD overtime into 24-hour clinician teams that answer those calls without a badge. Patrol stays for violence. The metric is fewer armed responses to medical emergencies, not a smaller force on paper.',
    88,
    'Draws a concrete line between crisis response and patrol.',
    now()
  ),
  (
    'a4960001-0004-4000-8000-000000000004',
    'deba0001-0002-4000-8000-000000000002',
    'c0a1d001-0002-4000-8000-000000000002',
    1,
    'Clinicians are useful as a contract, not as a raid on patrol overtime. Response times downtown are already the complaint I hear. Keep the overtime budget, hire the clinicians on top with a capped contract, and publish the time-to-scene numbers. Shifting the existing pot just makes the next violent call wait.',
    79,
    'Rejects the shift and offers an additive contract. On topic.',
    now()
  ),
  (
    'a4960001-0005-4000-8000-000000000005',
    'deba0001-0003-4000-8000-000000000003',
    'c0a1d001-0003-4000-8000-000000000003',
    1,
    'Austin ISD sends recapture dollars out of District 14 while its own campuses cut librarians. I would raise the basic allotment, lower the recapture rate on the first band of Austin wealth, and tie the new dollars to teacher pay and special education, not administration. The current formula punishes the district for the property values its own residents already pay tax on.',
    90,
    'Specific on allotment and recapture. Matches a progressive school-finance case.',
    now()
  ),
  (
    'a4960001-0006-4000-8000-000000000006',
    'deba0001-0003-4000-8000-000000000003',
    'c0a1d001-0004-4000-8000-000000000004',
    1,
    'Raising the allotment is a statewide tax hike dressed up as an Austin problem. Recapture is how rural schools get funded. I would freeze the basic allotment, keep recapture, and require Austin ISD to publish a campus-level budget before it asks the Legislature for more. Local waste is not a reason to rewrite the finance system.',
    84,
    'Opposes the allotment increase and defends recapture. Internally consistent.',
    now()
  ),
  (
    'a4960001-0007-4000-8000-000000000007',
    'deba0001-0004-4000-8000-000000000004',
    'c0a1d001-0005-4000-8000-000000000005',
    1,
    'ERCOT does not need a new federal builder. It needs permission to connect lines that investors will already pay for. I would cut the federal permitting clock on interstate transmission to eighteen months, keep eminent domain narrow, and block any public renewable mandate attached to the permit. Faster lines, private capital, no new subsidy.',
    83,
    'Permitting reform without a public build-out. Matches a libertarian grid argument.',
    now()
  )
on conflict (id) do update
set
  debate_id = excluded.debate_id,
  author_id = excluded.author_id,
  round_number = excluded.round_number,
  content = excluded.content,
  consistency_score = excluded.consistency_score,
  consistency_critique = excluded.consistency_critique,
  graded_at = excluded.graded_at;

alter table public.arguments enable trigger grade_debate_on_argument_insert;

-- Vaulted cards on the race. status stays 'vaulted' so nothing is captured.
insert into public.escrow_pledges (
  id,
  voter_id,
  election_id,
  pledged_amount,
  stripe_setup_intent_id,
  stripe_customer_id,
  stripe_payment_method_id,
  status,
  mandate_accepted_at
)
values
  (
    'e5c00001-0001-4000-8000-000000000001',
    'a07e0001-0001-4000-8000-000000000001',
    'e1ec0001-0009-4000-8000-000000000009',
    500,
    'seti_seed_escrow_d9_jordan',
    'cus_seed_jordan',
    'pm_seed_jordan',
    'vaulted',
    now()
  ),
  (
    'e5c00001-0002-4000-8000-000000000002',
    'a07e0001-0003-4000-8000-000000000003',
    'e1ec0001-0009-4000-8000-000000000009',
    150,
    'seti_seed_escrow_d9_riley',
    'cus_seed_riley',
    'pm_seed_riley',
    'vaulted',
    now()
  ),
  (
    'e5c00001-0003-4000-8000-000000000003',
    'a07e0001-0002-4000-8000-000000000002',
    'e1ec0001-0014-4000-8000-000000000014',
    1000,
    'seti_seed_escrow_sd14_sam',
    'cus_seed_sam',
    'pm_seed_sam',
    'vaulted',
    now()
  ),
  (
    'e5c00001-0004-4000-8000-000000000004',
    'a07e0001-0001-4000-8000-000000000001',
    'e1ec0001-0037-4000-8000-000000000037',
    750,
    'seti_seed_escrow_tx37_jordan',
    'cus_seed_jordan',
    'pm_seed_jordan',
    'vaulted',
    now()
  )
on conflict (id) do update
set
  voter_id = excluded.voter_id,
  election_id = excluded.election_id,
  pledged_amount = excluded.pledged_amount,
  stripe_setup_intent_id = excluded.stripe_setup_intent_id,
  stripe_customer_id = excluded.stripe_customer_id,
  stripe_payment_method_id = excluded.stripe_payment_method_id,
  status = excluded.status,
  mandate_accepted_at = excluded.mandate_accepted_at,
  updated_at = now();

-- Campaign Hub reads pending campaign_pledges (candidate-scoped), not escrow_pledges.
insert into public.campaign_pledges (
  id,
  donor_id,
  candidate_id,
  election_id,
  amount,
  unlock_condition,
  debate_id,
  stripe_customer_id,
  stripe_payment_method_id,
  stripe_setup_intent_id,
  status
)
values
  (
    'c4a90001-0001-4000-8000-000000000001',
    'a07e0001-0001-4000-8000-000000000001',
    'c0a1d001-0001-4000-8000-000000000001',
    'e1ec0001-0009-4000-8000-000000000009',
    500,
    'ballot_access_filed',
    'deba0001-0001-4000-8000-000000000001',
    'cus_seed_jordan',
    'pm_seed_jordan',
    'seti_seed_campaign_maya_jordan',
    'pending'
  ),
  (
    'c4a90001-0002-4000-8000-000000000002',
    'a07e0001-0003-4000-8000-000000000003',
    'c0a1d001-0002-4000-8000-000000000002',
    'e1ec0001-0009-4000-8000-000000000009',
    150,
    'candidate_declares',
    'deba0001-0002-4000-8000-000000000002',
    'cus_seed_riley',
    'pm_seed_riley',
    'seti_seed_campaign_grant_riley',
    'pending'
  ),
  (
    'c4a90001-0003-4000-8000-000000000003',
    'a07e0001-0002-4000-8000-000000000002',
    'c0a1d001-0003-4000-8000-000000000003',
    'e1ec0001-0014-4000-8000-000000000014',
    1000,
    'debate_won',
    'deba0001-0003-4000-8000-000000000003',
    'cus_seed_sam',
    'pm_seed_sam',
    'seti_seed_campaign_elena_sam',
    'pending'
  ),
  (
    'c4a90001-0004-4000-8000-000000000004',
    'a07e0001-0002-4000-8000-000000000002',
    'c0a1d001-0004-4000-8000-000000000004',
    'e1ec0001-0014-4000-8000-000000000014',
    400,
    'candidate_declares',
    'deba0001-0003-4000-8000-000000000003',
    'cus_seed_sam',
    'pm_seed_sam',
    'seti_seed_campaign_marcus_sam',
    'pending'
  ),
  (
    'c4a90001-0005-4000-8000-000000000005',
    'a07e0001-0001-4000-8000-000000000001',
    'c0a1d001-0005-4000-8000-000000000005',
    'e1ec0001-0037-4000-8000-000000000037',
    750,
    'grassroots_threshold',
    'deba0001-0004-4000-8000-000000000004',
    'cus_seed_jordan',
    'pm_seed_jordan',
    'seti_seed_campaign_priya_jordan',
    'pending'
  )
on conflict (id) do update
set
  donor_id = excluded.donor_id,
  candidate_id = excluded.candidate_id,
  election_id = excluded.election_id,
  amount = excluded.amount,
  unlock_condition = excluded.unlock_condition,
  debate_id = excluded.debate_id,
  stripe_customer_id = excluded.stripe_customer_id,
  stripe_payment_method_id = excluded.stripe_payment_method_id,
  stripe_setup_intent_id = excluded.stripe_setup_intent_id,
  status = excluded.status,
  updated_at = now();

-- Civic feed question for the TX-10 House seat. Local reset deletes and
-- recreates that election, so this insert has to follow the election seed.
insert into public.election_questions (
  id,
  election_id,
  prompt,
  jurisdictional_level,
  primary_axis,
  applicable_ocd_ids,
  information_gain_score
)
values (
  'a10e0001-0010-4000-8000-000000000010',
  'e1ec0001-0010-4000-8000-000000000010',
  'Should Congress raise the cap on the state and local tax deduction for households in Texas''s 10th Congressional District?',
  'federal',
  'economy',
  jsonb_build_array('ocd-division/country:us/state:tx/cd:10'),
  1
)
on conflict (election_id, prompt) do update
set
  jurisdictional_level = excluded.jurisdictional_level,
  primary_axis = excluded.primary_axis,
  applicable_ocd_ids = excluded.applicable_ocd_ids,
  information_gain_score = excluded.information_gain_score;

-- TX-37 has a seeded floor and no banked question, so the civic feed
-- for that district rendered empty. The prompt matches the debate topic.
insert into public.election_questions (
  id,
  election_id,
  prompt,
  jurisdictional_level,
  primary_axis,
  applicable_ocd_ids,
  information_gain_score
)
values (
  'a10e0001-0037-4000-8000-000000000037',
  'e1ec0001-0037-4000-8000-000000000037',
  'Should Congress speed interstate transmission lines across the Texas grid?',
  'federal',
  'climate',
  jsonb_build_array('ocd-division/country:us/state:tx/cd:37'),
  1
)
on conflict (election_id, prompt) do update
set
  jurisdictional_level = excluded.jurisdictional_level,
  primary_axis = excluded.primary_axis,
  applicable_ocd_ids = excluded.applicable_ocd_ids,
  information_gain_score = excluded.information_gain_score;

update public.debates
set election_question_id = 'a10e0001-0037-4000-8000-000000000037'
where id = 'deba0001-0004-4000-8000-000000000004'
  and election_question_id is null;

-- Local test state: the runner account is already exploring TX-37 with a
-- 2-streak (1 from the debate 4cb29cbf win + 1 from calibration).
-- campaign_targets.user_id is a uuid, so the runner is looked up by username.
-- Auth users are created by sign-up, not this seed, so on a fresh reset the
-- account does not exist yet and this inserts nothing. Re-run this statement
-- after signing up as runner-a1dd76-5aa4.
insert into public.campaign_targets (user_id, election_id, status, alignment_streak)
select u.id, 'e1ec0001-0037-4000-8000-000000000037'::uuid, 'exploring', 2
from public.users u
where u.username = 'runner-a1dd76-5aa4'
on conflict (user_id, election_id) do nothing;

-- Platform arena. Economic axis is ideology_x (below 0 Democrat, otherwise
-- Republican). Social axis is ideology_y. Each bot sits next to one primary
-- so matchmaking has an open seat in that region of the plane.
--
--   tx-senate-dem   -0.34,  0.12   James Harlan, Blue Dog
--   tx-senate-rep    0.30,  0.18   Helen Cartwright, Moderate Republican
--   ny-mayor-dem    -0.86, -0.70   Alicia Moreno, Progressive
--   fl-governor-rep  0.86,  0.72   Travis Boone, MAGA
--
-- Sign-in for these four accounts is the same local password: seed-local-dev.

insert into public.primaries (
  id,
  party,
  office_name,
  state,
  district,
  ocd_id,
  baseline_x,
  baseline_y,
  slug,
  general_slug,
  cycle_year,
  primary_date,
  general_election_date,
  term_length_years,
  senate_class,
  status
)
values
  (
    'b71a0001-0001-4000-8000-000000000001',
    'democrat',
    'U.S. Senate',
    'TX',
    null,
    'ocd-division/country:us/state:tx',
    -0.34,
    0.12,
    'tx-senate-dem',
    'tx-senate',
    2026,
    '2026-03-03T20:00:00Z',
    '2026-11-03T00:00:00Z',
    6,
    2,
    'active'
  ),
  (
    'b71a0001-0002-4000-8000-000000000002',
    'republican',
    'U.S. Senate',
    'TX',
    null,
    'ocd-division/country:us/state:tx',
    0.30,
    0.18,
    'tx-senate-rep',
    'tx-senate',
    2026,
    '2026-03-03T20:00:00Z',
    '2026-11-03T00:00:00Z',
    6,
    2,
    'active'
  ),
  (
    'b71a0001-0003-4000-8000-000000000003',
    'democrat',
    'New York City Mayor',
    'NY',
    null,
    'ocd-division/country:us/state:ny/place:new_york',
    -0.86,
    -0.70,
    'ny-mayor-dem',
    'ny-mayor',
    2025,
    '2025-06-24T21:00:00Z',
    '2025-11-04T00:00:00Z',
    4,
    null,
    'active'
  ),
  (
    'b71a0001-0004-4000-8000-000000000004',
    'republican',
    'Governor',
    'FL',
    null,
    'ocd-division/country:us/state:fl',
    0.86,
    0.72,
    'fl-governor-rep',
    'fl-governor',
    2026,
    '2026-08-18T20:00:00Z',
    '2026-11-03T00:00:00Z',
    4,
    null,
    'active'
  )
on conflict (slug, cycle_year) do update
set
  party = excluded.party,
  office_name = excluded.office_name,
  state = excluded.state,
  district = excluded.district,
  ocd_id = excluded.ocd_id,
  baseline_x = excluded.baseline_x,
  baseline_y = excluded.baseline_y,
  general_slug = excluded.general_slug,
  primary_date = excluded.primary_date,
  general_election_date = excluded.general_election_date,
  term_length_years = excluded.term_length_years,
  senate_class = excluded.senate_class;

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token,
  is_sso_user,
  is_anonymous
)
values
  (
    '00000000-0000-0000-0000-000000000000',
    'b07a0001-0001-4000-8000-000000000001',
    'authenticated',
    'authenticated',
    'alicia.moreno@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Alicia Moreno"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'b07a0001-0002-4000-8000-000000000002',
    'authenticated',
    'authenticated',
    'james.harlan@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"James Harlan"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'b07a0001-0003-4000-8000-000000000003',
    'authenticated',
    'authenticated',
    'travis.boone@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Travis Boone"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'b07a0001-0004-4000-8000-000000000004',
    'authenticated',
    'authenticated',
    'helen.cartwright@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Helen Cartwright"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  )
on conflict (id) do nothing;

insert into auth.identities (
  id,
  user_id,
  identity_data,
  provider,
  provider_id,
  last_sign_in_at,
  created_at,
  updated_at
)
values
  (
    'b07a0001-0001-4000-8000-000000000001',
    'b07a0001-0001-4000-8000-000000000001',
    '{"sub":"b07a0001-0001-4000-8000-000000000001","email":"alicia.moreno@seed.where2run.local"}'::jsonb,
    'email',
    'alicia.moreno@seed.where2run.local',
    now(),
    now(),
    now()
  ),
  (
    'b07a0001-0002-4000-8000-000000000002',
    'b07a0001-0002-4000-8000-000000000002',
    '{"sub":"b07a0001-0002-4000-8000-000000000002","email":"james.harlan@seed.where2run.local"}'::jsonb,
    'email',
    'james.harlan@seed.where2run.local',
    now(),
    now(),
    now()
  ),
  (
    'b07a0001-0003-4000-8000-000000000003',
    'b07a0001-0003-4000-8000-000000000003',
    '{"sub":"b07a0001-0003-4000-8000-000000000003","email":"travis.boone@seed.where2run.local"}'::jsonb,
    'email',
    'travis.boone@seed.where2run.local',
    now(),
    now(),
    now()
  ),
  (
    'b07a0001-0004-4000-8000-000000000004',
    'b07a0001-0004-4000-8000-000000000004',
    '{"sub":"b07a0001-0004-4000-8000-000000000004","email":"helen.cartwright@seed.where2run.local"}'::jsonb,
    'email',
    'helen.cartwright@seed.where2run.local',
    now(),
    now(),
    now()
  )
on conflict (id) do nothing;

-- The signup trigger inserts a bare profile. Hand the synthetic key to these
-- stable ids if a previous cold start claimed it.
update public.profiles
set synthetic_key = null, updated_at = now()
where synthetic_key in ('progressive', 'blue-dog', 'maga', 'moderate')
  and id not in (
    'b07a0001-0001-4000-8000-000000000001',
    'b07a0001-0002-4000-8000-000000000002',
    'b07a0001-0003-4000-8000-000000000003',
    'b07a0001-0004-4000-8000-000000000004'
  );

insert into public.profiles (
  id,
  email,
  full_name,
  display_name,
  legal_name,
  ideology_x,
  ideology_y,
  onboarding_completed,
  is_verified,
  is_synthetic,
  synthetic_key,
  candidate_tier,
  updated_at
)
values
  (
    'b07a0001-0001-4000-8000-000000000001',
    'alicia.moreno@seed.where2run.local',
    'Alicia Moreno',
    'Alicia Moreno',
    'Alicia Moreno',
    -0.82,
    -0.66,
    true,
    true,
    true,
    'progressive',
    'pundit',
    now()
  ),
  (
    'b07a0001-0002-4000-8000-000000000002',
    'james.harlan@seed.where2run.local',
    'James Harlan',
    'James Harlan',
    'James Harlan',
    -0.30,
    0.16,
    true,
    true,
    true,
    'blue-dog',
    'pundit',
    now()
  ),
  (
    'b07a0001-0003-4000-8000-000000000003',
    'travis.boone@seed.where2run.local',
    'Travis Boone',
    'Travis Boone',
    'Travis Boone',
    0.82,
    0.68,
    true,
    true,
    true,
    'maga',
    'pundit',
    now()
  ),
  (
    'b07a0001-0004-4000-8000-000000000004',
    'helen.cartwright@seed.where2run.local',
    'Helen Cartwright',
    'Helen Cartwright',
    'Helen Cartwright',
    0.26,
    0.14,
    true,
    true,
    true,
    'moderate',
    'pundit',
    now()
  )
on conflict (id) do update
set
  email = excluded.email,
  full_name = excluded.full_name,
  display_name = excluded.display_name,
  legal_name = excluded.legal_name,
  ideology_x = excluded.ideology_x,
  ideology_y = excluded.ideology_y,
  onboarding_completed = excluded.onboarding_completed,
  is_verified = excluded.is_verified,
  is_synthetic = excluded.is_synthetic,
  synthetic_key = excluded.synthetic_key,
  candidate_tier = excluded.candidate_tier,
  updated_at = now();

-- Open questions. The Debates feed reads arena_debates, so each prompt also
-- gets an open_challenge seat with no challenger yet.
insert into public.debate_prompts (
  id,
  primary_id,
  author_id,
  author_kind,
  prompt_text,
  stance_text,
  ideology_x,
  ideology_y,
  status
)
select
  v.id,
  p.id,
  v.author_id,
  'ai',
  v.prompt_text,
  v.stance_text,
  v.ideology_x,
  v.ideology_y,
  'open'
from (
  values
    (
      'd3b70001-0001-4000-8000-000000000001'::uuid,
      'tx-senate-dem',
      2026,
      'b07a0001-0002-4000-8000-000000000002'::uuid,
      'Should the Democratic nominee for U.S. Senate in Texas campaign on a public option and a secure border?',
      'I want a Democratic primary that can win suburban counties: a public option, a secure border, and a narrow path to legal status.',
      -0.30::double precision,
      0.16::double precision
    ),
    (
      'd3b70001-0002-4000-8000-000000000002'::uuid,
      'tx-senate-rep',
      2026,
      'b07a0001-0004-4000-8000-000000000004'::uuid,
      'Should the Republican nominee for U.S. Senate in Texas cut taxes for small employers and leave abortion policy to the states?',
      'I want lower taxes for small employers, a secure border, and abortion policy left to the states.',
      0.26::double precision,
      0.14::double precision
    ),
    (
      'd3b70001-0003-4000-8000-000000000003'::uuid,
      'ny-mayor-dem',
      2025,
      'b07a0001-0001-4000-8000-000000000001'::uuid,
      'Should the Democratic nominee for mayor of New York City replace private insurance for city workers with a public plan?',
      'I want a public health plan for city workers, sector-wide bargaining, and civil-rights rules the city actually enforces.',
      -0.82::double precision,
      -0.66::double precision
    ),
    (
      'd3b70001-0004-4000-8000-000000000004'::uuid,
      'fl-governor-rep',
      2026,
      'b07a0001-0003-4000-8000-000000000003'::uuid,
      'Should the Republican nominee for governor of Florida cut the state budget and set traditional standards in public schools?',
      'I want deep spending cuts, traditional standards in public schools, and a much smaller state code.',
      0.82::double precision,
      0.68::double precision
    )
) as v(id, slug, cycle_year, author_id, prompt_text, stance_text, ideology_x, ideology_y)
join public.primaries p on p.slug = v.slug and p.cycle_year = v.cycle_year
on conflict (id) do update
set
  primary_id = excluded.primary_id,
  author_id = excluded.author_id,
  author_kind = excluded.author_kind,
  prompt_text = excluded.prompt_text,
  stance_text = excluded.stance_text,
  ideology_x = excluded.ideology_x,
  ideology_y = excluded.ideology_y,
  status = excluded.status;

insert into public.arena_debates (
  id,
  primary_id,
  prompt_id,
  candidate_a_id,
  stance_a,
  status
)
select
  v.id,
  p.id,
  v.prompt_id,
  v.author_id,
  v.stance_text,
  'open_challenge'
from (
  values
    (
      'a4e40001-0001-4000-8000-000000000001'::uuid,
      'd3b70001-0001-4000-8000-000000000001'::uuid,
      'tx-senate-dem',
      2026,
      'b07a0001-0002-4000-8000-000000000002'::uuid,
      'I want a Democratic primary that can win suburban counties: a public option, a secure border, and a narrow path to legal status.'
    ),
    (
      'a4e40001-0002-4000-8000-000000000002'::uuid,
      'd3b70001-0002-4000-8000-000000000002'::uuid,
      'tx-senate-rep',
      2026,
      'b07a0001-0004-4000-8000-000000000004'::uuid,
      'I want lower taxes for small employers, a secure border, and abortion policy left to the states.'
    ),
    (
      'a4e40001-0003-4000-8000-000000000003'::uuid,
      'd3b70001-0003-4000-8000-000000000003'::uuid,
      'ny-mayor-dem',
      2025,
      'b07a0001-0001-4000-8000-000000000001'::uuid,
      'I want a public health plan for city workers, sector-wide bargaining, and civil-rights rules the city actually enforces.'
    ),
    (
      'a4e40001-0004-4000-8000-000000000004'::uuid,
      'd3b70001-0004-4000-8000-000000000004'::uuid,
      'fl-governor-rep',
      2026,
      'b07a0001-0003-4000-8000-000000000003'::uuid,
      'I want deep spending cuts, traditional standards in public schools, and a much smaller state code.'
    )
) as v(id, prompt_id, slug, cycle_year, author_id, stance_text)
join public.primaries p on p.slug = v.slug and p.cycle_year = v.cycle_year
on conflict (id) do update
set
  primary_id = excluded.primary_id,
  prompt_id = excluded.prompt_id,
  candidate_a_id = excluded.candidate_a_id,
  candidate_b_id = null,
  stance_a = excluded.stance_a,
  stance_b = null,
  seat_locked_until = null,
  status = 'open_challenge',
  winner_id = null,
  is_tie = false,
  candidate_a_score = null,
  candidate_b_score = null,
  updated_at = now();

-- Q&A and Agenda fixture.
-- Two verified voters and two Democratic candidates on the Texas Senate 2026
-- primary. Password for every account is seed-local-dev.
--
--   nora.ellis@seed.where2run.local    verified voter, already asked
--   owen.briggs@seed.where2run.local   verified voter, can still ask
--   lena.ortiz@seed.where2run.local    candidate A, grassroots-funded, already replied
--   caleb.nguyen@seed.where2run.local  candidate B, PAC-funded, can still reply

do $$
begin
  if not exists (
    select 1
    from public.primaries
    where slug = 'tx-senate-dem'
      and cycle_year = 2026
  ) then
    raise exception 'Texas Senate 2026 Democratic primary is missing.';
  end if;
end $$;

update public.primaries
set status = 'active'
where slug = 'tx-senate-dem'
  and cycle_year = 2026;

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token,
  is_sso_user,
  is_anonymous
)
values
  (
    '00000000-0000-0000-0000-000000000000',
    'a0a00001-0001-4000-8000-000000000001',
    'authenticated',
    'authenticated',
    'nora.ellis@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Nora Ellis"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'a0a00001-0002-4000-8000-000000000002',
    'authenticated',
    'authenticated',
    'owen.briggs@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Owen Briggs"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'a0a00001-0003-4000-8000-000000000003',
    'authenticated',
    'authenticated',
    'lena.ortiz@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Lena Ortiz"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'a0a00001-0004-4000-8000-000000000004',
    'authenticated',
    'authenticated',
    'caleb.nguyen@seed.where2run.local',
    extensions.crypt('seed-local-dev', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Caleb Nguyen"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    '',
    false,
    false
  )
on conflict (id) do nothing;

insert into auth.identities (
  id,
  user_id,
  identity_data,
  provider,
  provider_id,
  last_sign_in_at,
  created_at,
  updated_at
)
values
  (
    'a0a00001-0001-4000-8000-000000000001',
    'a0a00001-0001-4000-8000-000000000001',
    '{"sub":"a0a00001-0001-4000-8000-000000000001","email":"nora.ellis@seed.where2run.local"}'::jsonb,
    'email',
    'nora.ellis@seed.where2run.local',
    now(),
    now(),
    now()
  ),
  (
    'a0a00001-0002-4000-8000-000000000002',
    'a0a00001-0002-4000-8000-000000000002',
    '{"sub":"a0a00001-0002-4000-8000-000000000002","email":"owen.briggs@seed.where2run.local"}'::jsonb,
    'email',
    'owen.briggs@seed.where2run.local',
    now(),
    now(),
    now()
  ),
  (
    'a0a00001-0003-4000-8000-000000000003',
    'a0a00001-0003-4000-8000-000000000003',
    '{"sub":"a0a00001-0003-4000-8000-000000000003","email":"lena.ortiz@seed.where2run.local"}'::jsonb,
    'email',
    'lena.ortiz@seed.where2run.local',
    now(),
    now(),
    now()
  ),
  (
    'a0a00001-0004-4000-8000-000000000004',
    'a0a00001-0004-4000-8000-000000000004',
    '{"sub":"a0a00001-0004-4000-8000-000000000004","email":"caleb.nguyen@seed.where2run.local"}'::jsonb,
    'email',
    'caleb.nguyen@seed.where2run.local',
    now(),
    now(),
    now()
  )
on conflict (id) do nothing;

insert into public.profiles (
  id,
  email,
  full_name,
  display_name,
  legal_name,
  ideology_x,
  ideology_y,
  onboarding_completed,
  is_verified,
  tier2_status,
  candidate_tier,
  state_code,
  ocd_ids,
  is_synthetic,
  updated_at
)
values
  (
    'a0a00001-0001-4000-8000-000000000001',
    'nora.ellis@seed.where2run.local',
    'Nora Ellis',
    'Nora Ellis',
    'Nora Ellis',
    -0.36,
    0.08,
    true,
    true,
    'verified',
    'pundit',
    'TX',
    array['ocd-division/country:us/state:tx']::text[],
    false,
    now()
  ),
  (
    'a0a00001-0002-4000-8000-000000000002',
    'owen.briggs@seed.where2run.local',
    'Owen Briggs',
    'Owen Briggs',
    'Owen Briggs',
    -0.28,
    0.15,
    true,
    true,
    'verified',
    'pundit',
    'TX',
    array['ocd-division/country:us/state:tx']::text[],
    false,
    now()
  ),
  (
    'a0a00001-0003-4000-8000-000000000003',
    'lena.ortiz@seed.where2run.local',
    'Lena Ortiz',
    'Lena Ortiz',
    'Lena Ortiz',
    -0.40,
    0.10,
    true,
    true,
    'verified',
    'declared_candidate',
    'TX',
    array['ocd-division/country:us/state:tx']::text[],
    false,
    now()
  ),
  (
    'a0a00001-0004-4000-8000-000000000004',
    'caleb.nguyen@seed.where2run.local',
    'Caleb Nguyen',
    'Caleb Nguyen',
    'Caleb Nguyen',
    -0.22,
    0.20,
    true,
    true,
    'verified',
    'declared_candidate',
    'TX',
    array['ocd-division/country:us/state:tx']::text[],
    false,
    now()
  )
on conflict (id) do update
set
  email = excluded.email,
  full_name = excluded.full_name,
  display_name = excluded.display_name,
  legal_name = excluded.legal_name,
  ideology_x = excluded.ideology_x,
  ideology_y = excluded.ideology_y,
  onboarding_completed = excluded.onboarding_completed,
  is_verified = excluded.is_verified,
  tier2_status = excluded.tier2_status,
  candidate_tier = excluded.candidate_tier,
  state_code = excluded.state_code,
  ocd_ids = excluded.ocd_ids,
  is_synthetic = excluded.is_synthetic,
  updated_at = now();

insert into public.users (
  id,
  username,
  ideology_vector,
  target_district_id,
  residency_state,
  residency_zip,
  ocd_identifiers,
  home_ocd_ids,
  tier_2_verified,
  is_verified,
  is_eligible_federal,
  is_eligible_local,
  verification_tier,
  elo_rating,
  updated_at
)
values
  (
    'a0a00001-0001-4000-8000-000000000001',
    'seed-nora-ellis',
    '[0.62,0.58,0.44,0.40,0.66,0.58,0.36,0.40,0.64,0.64]'::vector(10),
    'd1570001-0037-4000-8000-000000000037',
    'TX',
    '78701',
    array['ocd-division/country:us/state:tx']::text[],
    array['ocd-division/country:us/state:tx']::text[],
    true,
    true,
    true,
    true,
    'voter_verified',
    1200,
    now()
  ),
  (
    'a0a00001-0002-4000-8000-000000000002',
    'seed-owen-briggs',
    '[0.58,0.60,0.48,0.42,0.60,0.60,0.40,0.42,0.60,0.58]'::vector(10),
    'd1570001-0037-4000-8000-000000000037',
    'TX',
    '78701',
    array['ocd-division/country:us/state:tx']::text[],
    array['ocd-division/country:us/state:tx']::text[],
    true,
    true,
    true,
    true,
    'voter_verified',
    1200,
    now()
  ),
  (
    'a0a00001-0003-4000-8000-000000000003',
    'seed-lena-ortiz',
    '[0.66,0.60,0.42,0.38,0.70,0.60,0.32,0.38,0.68,0.68]'::vector(10),
    'd1570001-0037-4000-8000-000000000037',
    'TX',
    '78701',
    array['ocd-division/country:us/state:tx']::text[],
    array['ocd-division/country:us/state:tx']::text[],
    true,
    true,
    true,
    true,
    'candidate_verified',
    1320,
    now()
  ),
  (
    'a0a00001-0004-4000-8000-000000000004',
    'seed-caleb-nguyen',
    '[0.54,0.56,0.50,0.46,0.58,0.56,0.44,0.46,0.56,0.52]'::vector(10),
    'd1570001-0037-4000-8000-000000000037',
    'TX',
    '78701',
    array['ocd-division/country:us/state:tx']::text[],
    array['ocd-division/country:us/state:tx']::text[],
    true,
    true,
    true,
    true,
    'candidate_verified',
    1460,
    now()
  )
on conflict (id) do update
set
  username = excluded.username,
  ideology_vector = excluded.ideology_vector,
  target_district_id = excluded.target_district_id,
  residency_state = excluded.residency_state,
  residency_zip = excluded.residency_zip,
  ocd_identifiers = excluded.ocd_identifiers,
  home_ocd_ids = excluded.home_ocd_ids,
  tier_2_verified = excluded.tier_2_verified,
  is_verified = excluded.is_verified,
  is_eligible_federal = excluded.is_eligible_federal,
  is_eligible_local = excluded.is_eligible_local,
  verification_tier = excluded.verification_tier,
  elo_rating = excluded.elo_rating,
  updated_at = now();

insert into public.candidates (
  id,
  display_name,
  office_sought,
  bio,
  residency_state,
  ideology_vector,
  ideological_vector,
  primary_id,
  pac_agreement_accepted,
  pac_agreement_accepted_at,
  onboarding_completed,
  updated_at
)
select
  v.id,
  v.display_name,
  'U.S. Senate',
  v.bio,
  'TX',
  v.ideology_vector,
  v.ideological_vector,
  p.id,
  true,
  now(),
  true,
  now()
from (
  values
    (
      'a0a00001-0003-4000-8000-000000000003'::uuid,
      'Lena Ortiz',
      'Grassroots Democrat for U.S. Senate. Public option, Medicaid expansion, and a narrower coverage gap.',
      '[0.66,0.60,0.42,0.38,0.70,0.60,0.32,0.38,0.68,0.68]'::vector(10),
      '{"x":-0.40,"y":0.10}'::jsonb
    ),
    (
      'a0a00001-0004-4000-8000-000000000004'::uuid,
      'Caleb Nguyen',
      'PAC-backed Democrat for U.S. Senate. Suburban outreach, a public option, and a secure border.',
      '[0.54,0.56,0.50,0.46,0.58,0.56,0.44,0.46,0.56,0.52]'::vector(10),
      '{"x":-0.22,"y":0.20}'::jsonb
    )
) as v(id, display_name, bio, ideology_vector, ideological_vector)
join public.primaries p
  on p.slug = 'tx-senate-dem'
 and p.cycle_year = 2026
on conflict (id) do update
set
  display_name = excluded.display_name,
  office_sought = excluded.office_sought,
  bio = excluded.bio,
  residency_state = excluded.residency_state,
  ideology_vector = excluded.ideology_vector,
  ideological_vector = excluded.ideological_vector,
  primary_id = excluded.primary_id,
  pac_agreement_accepted = excluded.pac_agreement_accepted,
  pac_agreement_accepted_at = excluded.pac_agreement_accepted_at,
  onboarding_completed = excluded.onboarding_completed,
  updated_at = now();

insert into public.community_prompts (
  id,
  primary_id,
  voter_id,
  title,
  content,
  upvote_count,
  created_at
)
select
  v.id,
  p.id,
  v.voter_id,
  v.title,
  v.content,
  v.upvote_count,
  v.created_at
from (
  values
    (
      'c40a0001-0001-4000-8000-000000000001'::uuid,
      'a0a00001-0001-4000-8000-000000000001'::uuid,
      'Expand Medicaid and close the coverage gap',
      'Texas still leaves a coverage gap between Medicaid and the marketplace. The nominee should say how they would expand coverage without blowing a hole in the state budget.',
      18,
      timezone('utc'::text, now()) - interval '3 days'
    ),
    (
      'c40a0001-0002-4000-8000-000000000002'::uuid,
      'a0a00001-0002-4000-8000-000000000002'::uuid,
      'Cap homestead property-tax growth',
      'Appraisal spikes are pricing people out of houses they already own. Cap homestead growth and say what replaces the school revenue.',
      7,
      timezone('utc'::text, now()) - interval '2 days'
    ),
    (
      'c40a0001-0003-4000-8000-000000000003'::uuid,
      'a0a00001-0001-4000-8000-000000000001'::uuid,
      'Weatherize the grid before the next freeze',
      'Another winter storm should not take the power down. Weatherize plants and say who pays: ratepayers, the state, or the generators.',
      3,
      timezone('utc'::text, now()) - interval '1 day'
    )
) as v(id, voter_id, title, content, upvote_count, created_at)
join public.primaries p
  on p.slug = 'tx-senate-dem'
 and p.cycle_year = 2026
on conflict (id) do update
set
  primary_id = excluded.primary_id,
  voter_id = excluded.voter_id,
  title = excluded.title,
  content = excluded.content,
  upvote_count = excluded.upvote_count,
  created_at = excluded.created_at;

insert into public.debate_prompts (
  id,
  primary_id,
  author_id,
  author_kind,
  prompt_text,
  stance_text,
  ideology_x,
  ideology_y,
  status,
  source_prompt_id
)
select
  'd3b7a001-0001-4000-8000-0000000000a1'::uuid,
  p.id,
  'a0a00001-0003-4000-8000-000000000003'::uuid,
  'user',
  'Expand Medicaid and close the coverage gap',
  'I would expand Medicaid, pay for it by closing the coverage-gap churn, and keep a public option beside it so people are not dropped between jobs.',
  -0.40,
  0.10,
  'locked',
  'c40a0001-0001-4000-8000-000000000001'::uuid
from public.primaries p
where p.slug = 'tx-senate-dem'
  and p.cycle_year = 2026
on conflict (id) do update
set
  primary_id = excluded.primary_id,
  author_id = excluded.author_id,
  author_kind = excluded.author_kind,
  prompt_text = excluded.prompt_text,
  stance_text = excluded.stance_text,
  ideology_x = excluded.ideology_x,
  ideology_y = excluded.ideology_y,
  status = excluded.status,
  source_prompt_id = excluded.source_prompt_id;

insert into public.arena_debates (
  id,
  primary_id,
  prompt_id,
  candidate_a_id,
  candidate_b_id,
  stance_a,
  stance_b,
  seat_locked_until,
  status,
  exchange_round,
  is_tie
)
select
  'a4e4a001-0001-4000-8000-0000000000a1'::uuid,
  p.id,
  'd3b7a001-0001-4000-8000-0000000000a1'::uuid,
  'a0a00001-0003-4000-8000-000000000003'::uuid,
  'a0a00001-0004-4000-8000-000000000004'::uuid,
  'I would expand Medicaid, pay for it by closing the coverage-gap churn, and keep a public option beside it so people are not dropped between jobs.',
  'Expand coverage, but do not open the full Medicaid rolls on day one. Start with a public option for people in the gap and a federal match that does not stick the state with the whole bill.',
  timezone('utc'::text, now()) + interval '18 hours',
  'active',
  2,
  false
from public.primaries p
where p.slug = 'tx-senate-dem'
  and p.cycle_year = 2026
on conflict (id) do update
set
  primary_id = excluded.primary_id,
  prompt_id = excluded.prompt_id,
  candidate_a_id = excluded.candidate_a_id,
  candidate_b_id = excluded.candidate_b_id,
  stance_a = excluded.stance_a,
  stance_b = excluded.stance_b,
  seat_locked_until = excluded.seat_locked_until,
  status = excluded.status,
  exchange_round = excluded.exchange_round,
  is_tie = false,
  winner_id = null,
  candidate_a_score = null,
  candidate_b_score = null,
  updated_at = now();

-- arguments.debate_id points at public.debates, so the live floor shares this id.
insert into public.debates (
  id,
  district_id,
  election_id,
  topic,
  candidate_a_id,
  candidate_b_id,
  status,
  current_round,
  expires_at
)
select
  'a4e4a001-0001-4000-8000-0000000000a1'::uuid,
  'd1570001-0037-4000-8000-000000000037'::uuid,
  e.id,
  'Expand Medicaid and close the coverage gap',
  'a0a00001-0003-4000-8000-000000000003'::uuid,
  'a0a00001-0004-4000-8000-000000000004'::uuid,
  'active',
  2,
  timezone('utc'::text, now()) + interval '18 hours'
from public.elections e
where e.slug = 'tx-us-house-37-2026'
on conflict (id) do update
set
  district_id = excluded.district_id,
  election_id = excluded.election_id,
  topic = excluded.topic,
  candidate_a_id = excluded.candidate_a_id,
  candidate_b_id = excluded.candidate_b_id,
  status = excluded.status,
  current_round = excluded.current_round,
  expires_at = excluded.expires_at;

alter table public.arguments disable trigger grade_debate_on_argument_insert;

insert into public.arguments (
  id,
  debate_id,
  author_id,
  round_number,
  content,
  consistency_score,
  consistency_critique,
  graded_at
)
values
  (
    'a496a001-0001-4000-8000-000000000001',
    'a4e4a001-0001-4000-8000-0000000000a1',
    'a0a00001-0003-4000-8000-000000000003',
    1,
    'I would expand Medicaid, pay for it by closing the coverage-gap churn, and keep a public option beside it so people are not dropped between jobs.',
    88,
    'Stays on coverage and how to pay for it.',
    timezone('utc'::text, now()) - interval '6 hours'
  ),
  (
    'a496a001-0002-4000-8000-000000000002',
    'a4e4a001-0001-4000-8000-0000000000a1',
    'a0a00001-0004-4000-8000-000000000004',
    1,
    'Expand coverage, but do not open the full Medicaid rolls on day one. Start with a public option for people in the gap and a federal match that does not stick the state with the whole bill.',
    84,
    'Accepts expansion and limits the first step. On topic.',
    timezone('utc'::text, now()) - interval '4 hours'
  ),
  (
    'a496a001-0003-4000-8000-000000000003',
    'a4e4a001-0001-4000-8000-0000000000a1',
    'a0a00001-0003-4000-8000-000000000003',
    2,
    'A public option alone still leaves people in the gap who never see a marketplace plan. Round two is the Medicaid expansion itself, with the public option as the bridge, not the substitute.',
    null,
    null,
    null
  )
on conflict (id) do update
set
  debate_id = excluded.debate_id,
  author_id = excluded.author_id,
  round_number = excluded.round_number,
  content = excluded.content,
  consistency_score = excluded.consistency_score,
  consistency_critique = excluded.consistency_critique,
  graded_at = excluded.graded_at;

alter table public.arguments enable trigger grade_debate_on_argument_insert;

insert into public.primary_standings (
  id,
  user_id,
  primary_id,
  civic_standing,
  debates_count,
  debates_logged,
  ties,
  policy_consistency,
  pledged_war_chest,
  institutional_war_chest,
  is_nominee
)
select
  v.id,
  v.user_id,
  p.id,
  v.civic_standing,
  1,
  0,
  0,
  100,
  v.grassroots,
  v.institutional,
  false
from (
  values
    (
      '57a00001-0001-4000-8000-000000000001'::uuid,
      'a0a00001-0003-4000-8000-000000000003'::uuid,
      1320,
      4800::numeric,
      600::numeric
    ),
    (
      '57a00001-0002-4000-8000-000000000002'::uuid,
      'a0a00001-0004-4000-8000-000000000004'::uuid,
      1460,
      900::numeric,
      7500::numeric
    )
) as v(id, user_id, civic_standing, grassroots, institutional)
join public.primaries p
  on p.slug = 'tx-senate-dem'
 and p.cycle_year = 2026
on conflict (user_id, primary_id) do update
set
  civic_standing = excluded.civic_standing,
  debates_count = excluded.debates_count,
  debates_logged = excluded.debates_logged,
  ties = excluded.ties,
  policy_consistency = excluded.policy_consistency,
  pledged_war_chest = excluded.pledged_war_chest,
  institutional_war_chest = excluded.institutional_war_chest,
  is_nominee = excluded.is_nominee,
  updated_at = now();

insert into public.platform_pledges (
  id,
  donor_id,
  candidate_id,
  primary_id,
  amount,
  source,
  status,
  entity_id
)
select
  v.id,
  v.donor_id,
  v.candidate_id,
  p.id,
  v.amount,
  v.source,
  'pledged',
  e.id
from (
  values
    (
      'f1a00001-0001-4000-8000-000000000001'::uuid,
      'a0a00001-0001-4000-8000-000000000001'::uuid,
      'a0a00001-0003-4000-8000-000000000003'::uuid,
      4800::numeric,
      'grassroots',
      null::text
    ),
    (
      'f1a00001-0002-4000-8000-000000000002'::uuid,
      'a0a00001-0002-4000-8000-000000000002'::uuid,
      'a0a00001-0003-4000-8000-000000000003'::uuid,
      600::numeric,
      'institutional',
      'lone-star-prosperity'
    ),
    (
      'f1a00001-0003-4000-8000-000000000003'::uuid,
      'a0a00001-0001-4000-8000-000000000001'::uuid,
      'a0a00001-0004-4000-8000-000000000004'::uuid,
      900::numeric,
      'grassroots',
      null::text
    ),
    (
      'f1a00001-0004-4000-8000-000000000004'::uuid,
      'a0a00001-0002-4000-8000-000000000002'::uuid,
      'a0a00001-0004-4000-8000-000000000004'::uuid,
      7500::numeric,
      'institutional',
      'lone-star-prosperity'
    )
) as v(id, donor_id, candidate_id, amount, source, entity_slug)
join public.primaries p
  on p.slug = 'tx-senate-dem'
 and p.cycle_year = 2026
left join public.entities e
  on e.slug = v.entity_slug
on conflict (id) do update
set
  donor_id = excluded.donor_id,
  candidate_id = excluded.candidate_id,
  primary_id = excluded.primary_id,
  amount = excluded.amount,
  source = excluded.source,
  status = excluded.status,
  entity_id = excluded.entity_id;

insert into public.institutional_pledges (
  id,
  entity_id,
  candidate_id,
  primary_id,
  amount,
  status
)
select
  v.id,
  e.id,
  v.candidate_id,
  p.id,
  v.amount,
  'accepted'
from (
  values
    (
      'f1a00001-0005-4000-8000-000000000005'::uuid,
      'a0a00001-0003-4000-8000-000000000003'::uuid,
      600::numeric
    ),
    (
      'f1a00001-0006-4000-8000-000000000006'::uuid,
      'a0a00001-0004-4000-8000-000000000004'::uuid,
      7500::numeric
    )
) as v(id, candidate_id, amount)
join public.entities e
  on e.slug = 'lone-star-prosperity'
join public.primaries p
  on p.slug = 'tx-senate-dem'
 and p.cycle_year = 2026
on conflict (id) do update
set
  entity_id = excluded.entity_id,
  candidate_id = excluded.candidate_id,
  primary_id = excluded.primary_id,
  amount = excluded.amount,
  status = excluded.status;

insert into public.campaign_pledges (
  id,
  donor_id,
  user_id,
  candidate_id,
  election_id,
  amount,
  unlock_condition,
  debate_id,
  stripe_customer_id,
  stripe_payment_method_id,
  stripe_setup_intent_id,
  status
)
select
  v.id,
  v.donor_id,
  v.donor_id,
  v.candidate_id,
  e.id,
  v.amount,
  v.unlock_condition,
  'a4e4a001-0001-4000-8000-0000000000a1'::uuid,
  v.customer_id,
  v.payment_method_id,
  v.setup_intent_id,
  'held'
from (
  values
    (
      'f1a00001-0007-4000-8000-000000000007'::uuid,
      'a0a00001-0001-4000-8000-000000000001'::uuid,
      'a0a00001-0003-4000-8000-000000000003'::uuid,
      250::numeric,
      'debate_won',
      'cus_seed_nora',
      'pm_seed_nora',
      'seti_seed_qa_nora_lena'
    ),
    (
      'f1a00001-0008-4000-8000-000000000008'::uuid,
      'a0a00001-0002-4000-8000-000000000002'::uuid,
      'a0a00001-0004-4000-8000-000000000004'::uuid,
      800::numeric,
      'ballot_access_filed',
      'cus_seed_owen',
      'pm_seed_owen',
      'seti_seed_qa_owen_caleb'
    )
) as v(
  id,
  donor_id,
  candidate_id,
  amount,
  unlock_condition,
  customer_id,
  payment_method_id,
  setup_intent_id
)
join public.elections e
  on e.slug = 'tx-us-house-37-2026'
on conflict (id) do update
set
  donor_id = excluded.donor_id,
  user_id = excluded.user_id,
  candidate_id = excluded.candidate_id,
  election_id = excluded.election_id,
  amount = excluded.amount,
  unlock_condition = excluded.unlock_condition,
  debate_id = excluded.debate_id,
  stripe_customer_id = excluded.stripe_customer_id,
  stripe_payment_method_id = excluded.stripe_payment_method_id,
  stripe_setup_intent_id = excluded.stripe_setup_intent_id,
  status = excluded.status,
  updated_at = now();

insert into public.constituent_questions (
  id,
  debate_id,
  voter_id,
  content
)
values
  (
    'c0a5a001-0001-4000-8000-000000000001',
    'a4e4a001-0001-4000-8000-0000000000a1',
    'a0a00001-0001-4000-8000-000000000001',
    'If you expand Medicaid, what do you cut or raise so rural hospitals are not left with the bill?'
  )
on conflict (debate_id, voter_id) do update
set content = excluded.content;

insert into public.candidate_answers (
  id,
  question_id,
  candidate_id,
  content
)
values
  (
    'c0a5a001-0002-4000-8000-000000000002',
    'c0a5a001-0001-4000-8000-000000000001',
    'a0a00001-0003-4000-8000-000000000003',
    'The federal match covers most of the expansion. I would pair it with a hospital directed-payment program so rural facilities are paid for the uncompensated care they already deliver, instead of shifting that cost onto local property taxes.'
  )
on conflict (question_id, candidate_id) do update
set content = excluded.content;

-- Nationwide 50-state US Senate baseline (primaries, candidates, primary_questions)
-- lives in supabase/seed_nationwide_primaries.sql and runs next via config.toml.

-- ---------------------------------------------------------------------------
-- Overlapping Austin-area primaries for the live demo / SSR foundation.
-- TX-10 (U.S. House), Texas State House 49, and Austin City Council D9.
-- Stable UUIDs + ON CONFLICT keep this safe to re-run.
-- ---------------------------------------------------------------------------

insert into public.primaries (
  id,
  party,
  office_name,
  state,
  district,
  ocd_id,
  baseline_x,
  baseline_y,
  slug,
  general_slug,
  cycle_year,
  primary_date,
  general_election_date,
  term_length_years,
  senate_class,
  status,
  title,
  level,
  filing_fee_cents,
  filing_deadline
)
values
  (
    'b71a0010-0010-4000-8000-000000000010',
    'democrat',
    'U.S. House',
    'TX',
    '10',
    'ocd-division/country:us/state:tx/cd:10',
    -0.42,
    -0.22,
    'tx-10-dem',
    'tx-10',
    2026,
    '2026-03-03T20:00:00Z',
    '2026-11-03T00:00:00Z',
    2,
    null,
    'active',
    'U.S. House · TX-10 Democratic Primary',
    'federal',
    312500,
    '2026-12-14T06:00:00Z'
  ),
  (
    'b71a0049-0049-4000-8000-000000000049',
    'democrat',
    'Texas State House',
    'TX',
    '49',
    'ocd-division/country:us/state:tx/sldl:49',
    -0.48,
    -0.28,
    'tx-hd-49-dem',
    'tx-hd-49',
    2026,
    '2026-03-03T20:00:00Z',
    '2026-11-03T00:00:00Z',
    2,
    null,
    'active',
    'Texas State House · District 49 Democratic Primary',
    'state',
    75000,
    '2026-12-14T06:00:00Z'
  ),
  (
    'b71a0009-0009-4000-8000-000000000009',
    'democrat',
    'Austin City Council',
    'TX',
    '9',
    'ocd-division/country:us/state:tx/place:austin/council_district:9',
    -0.56,
    -0.34,
    'austin-council-d9-dem',
    'austin-council-d9',
    2026,
    '2026-11-03T20:00:00Z',
    '2026-11-03T00:00:00Z',
    2,
    null,
    'active',
    'Austin City Council · District 9',
    'local',
    50000,
    '2026-08-17T05:00:00Z'
  )
on conflict (slug, cycle_year) do update
set
  party = excluded.party,
  office_name = excluded.office_name,
  state = excluded.state,
  district = excluded.district,
  ocd_id = excluded.ocd_id,
  baseline_x = excluded.baseline_x,
  baseline_y = excluded.baseline_y,
  general_slug = excluded.general_slug,
  primary_date = excluded.primary_date,
  general_election_date = excluded.general_election_date,
  term_length_years = excluded.term_length_years,
  status = excluded.status,
  title = excluded.title,
  level = excluded.level,
  filing_fee_cents = excluded.filing_fee_cents,
  filing_deadline = excluded.filing_deadline;
