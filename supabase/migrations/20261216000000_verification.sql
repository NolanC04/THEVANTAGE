-- Verification Engine, functions 1-4 (Operating Model v1.0 measurement design).
-- 1 Preregistration: the analysis plan is locked (text + SHA-256) before the T0 baseline; versions are append-only.
-- 2 Wave schedule: computed in code from the cohort plan (lib/airman/verification.ts); no table.
-- 3 Comparison intake: already served by the comparison role and passphrase invites.
-- 4 Supervisor rating link: one tokenized link per consenting applicant per supervisor wave; no login.

create table airman_preregistrations (
  id uuid primary key default gen_random_uuid(),
  version int not null unique,
  body text not null,
  sha256 text not null,
  locked_by uuid references airman_profiles(id),
  locked_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table airman_preregistrations enable row level security;
create policy "airman preregistrations: staff read" on airman_preregistrations for select using (airman_is_staff());
-- Append-only: no update or delete policy, and the server never updates a locked version.

create table airman_supervisor_links (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references airman_applications(id) on delete cascade,
  wave text not null check (wave in ('S0', 'S1', 'S4', 'S8')),
  token_hash text not null unique,
  created_by uuid references airman_profiles(id),
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now(),
  unique (application_id, wave)
);
alter table airman_supervisor_links enable row level security;
create policy "airman supervisor links: staff read" on airman_supervisor_links for select using (airman_is_staff());

-- Ratings carry no learner name or email; they join to the link only. Reports show group means at or above the report threshold.
create table airman_supervisor_ratings (
  id uuid primary key default gen_random_uuid(),
  link_id uuid not null unique references airman_supervisor_links(id) on delete cascade,
  wave text not null check (wave in ('S0', 'S1', 'S4', 'S8')),
  responses jsonb not null,
  at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table airman_supervisor_ratings enable row level security;
create policy "airman supervisor ratings: staff read" on airman_supervisor_ratings for select using (airman_is_staff());

grant all on airman_preregistrations, airman_supervisor_links, airman_supervisor_ratings to service_role;
