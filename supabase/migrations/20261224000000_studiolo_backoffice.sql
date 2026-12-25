-- Studiolo (member library), back-office schedule, service submissions, privacy consent. Additive only.

create table if not exists studiolo_items (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references members(id) on delete cascade,
  kind text not null check (kind in ('project','note','almanac','movie','video','music','other')),
  title text not null,
  body text,
  url text,
  position int not null default 0,
  created_at timestamptz not null default now()
);
alter table studiolo_items enable row level security;
-- Owner only. No facilitator or admin policy: it holds private writing.
create policy "studiolo own" on studiolo_items for all using (member_id = auth.uid()) with check (member_id = auth.uid());

create table if not exists cohort_sessions (
  id uuid primary key default gen_random_uuid(),
  cohort_id text not null references cohorts(id) on delete cascade,
  on_date date not null,
  title text not null,
  modules int[] not null default '{}',
  covered boolean not null default false,
  created_at timestamptz not null default now()
);
-- Service role only.
alter table cohort_sessions enable row level security;

-- Only the last four digits of a DoD ID are ever accepted. No full ID numbers, no documents.
create table if not exists service_submissions (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null unique references members(id) on delete cascade,
  full_name text not null,
  service text not null check (service in ('service_member','veteran')),
  gov_email text,
  dod_last4 text not null check (dod_last4 ~ '^[0-9]{4}$'),
  token text not null,
  email_confirmed_at timestamptz,
  status text not null default 'pending' check (status in ('pending','approved','declined')),
  created_at timestamptz not null default now()
);
alter table service_submissions enable row level security;

create table if not exists privacy_consents (
  member_id uuid primary key references members(id) on delete cascade,
  version text not null,
  accepted_at timestamptz not null default now()
);
alter table privacy_consents enable row level security;
