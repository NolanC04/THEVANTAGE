-- The Almanac as a reading (3 Dec 2026).
-- Members answer each program's Almanac questions inside its modules. A reading is written in the
-- background on every answer and seal, and stays hidden until the program is complete:
-- self-paced when every module is sealed, cohort when the cohort graduates.
-- Private to the owner, like the rest of the Almanac: no facilitator, staff or admin read policy exists.

create table almanac_responses (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references members(id) on delete cascade,
  program_slug text not null,
  module_number int not null,
  item_id text not null,
  value int not null,
  answered_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (member_id, item_id)
);

-- scope = a program slug, or 'joint' for the Almanac across every completed program.
create table almanac_readings (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references members(id) on delete cascade,
  scope text not null,
  reading jsonb not null,
  computed_at timestamptz not null default now(),
  revealed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (member_id, scope)
);

-- How a member walks a program: self-paced (Library) or with a cohort.
create table enrollments (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references members(id) on delete cascade,
  program_slug text not null,
  mode text not null check (mode in ('self_paced','cohort')),
  cohort_id text references cohorts(id),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (member_id, program_slug)
);

-- Which program a cohort walks, its released modules, and its graduation.
alter table cohorts add column program_slug text not null default 'aapex';
alter table cohorts add column graduated_at timestamptz;

create table cohort_releases (
  id uuid primary key default gen_random_uuid(),
  cohort_id text not null references cohorts(id) on delete cascade,
  module_number int not null,
  released_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (cohort_id, module_number)
);

alter table almanac_responses enable row level security;
alter table almanac_readings enable row level security;
alter table enrollments enable row level security;
alter table cohort_releases enable row level security;

create policy "almanac responses: owner only" on almanac_responses for all
  using (auth.uid() = member_id) with check (auth.uid() = member_id);
-- Readings are written by the server only; the owner may read one once it has been revealed.
create policy "almanac readings: owner reads once revealed" on almanac_readings for select
  using (auth.uid() = member_id and revealed_at is not null);
create policy "enrollments: owner reads" on enrollments for select using (auth.uid() = member_id);
create policy "cohort releases public" on cohort_releases for select using (true);

grant all on almanac_responses, almanac_readings, enrollments, cohort_releases to service_role;
