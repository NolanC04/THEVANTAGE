-- AAPEX Operating Model v1.0 (5 Dec 2026): first call and dilemmas, the three-question check, framework work,
-- field sets with peer feedback, core/open seats and huddle leads, core-seat applications, version notes, Field Manual.
-- Doc: https://claude.ai/artifact/V8akcPerChvfXA3nfTCFL7

-- Module entries (the Almanac): owner-only policies already cover these new columns.
alter table airman_module_entries
  add column if not exists dilemmas jsonb not null default '[]',
  add column if not exists check_answers jsonb,
  add column if not exists framework_data jsonb;

-- Seats: core (applied, committed, measured) or open (lineup by lineup). Existing members stay open until set.
alter table airman_class_members
  add column if not exists seat text not null default 'open' check (seat in ('core', 'open')),
  add column if not exists mentor boolean not null default false;

-- Field sets. The reflection is private to the owner; the action post is read by the member's own group
-- through the server (service role), never through a direct policy, so RLS stays owner-only.
create table airman_field_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references airman_profiles(id) on delete cascade,
  class_id uuid references airman_classes(id) on delete set null,
  lineup int not null check (lineup between 1 and 8),
  reflection jsonb not null default '[]',
  action_post text not null default '',
  nolan_only boolean not null default false,
  standby boolean not null default false,
  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create unique index airman_field_sets_one_per_lineup on airman_field_sets (user_id, lineup, standby);
alter table airman_field_sets enable row level security;
create policy "airman field sets: owner only" on airman_field_sets for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Peer feedback: three fixed boxes. The author owns the row; the post's owner reads it through the server.
create table airman_peer_feedback (
  id uuid primary key default gen_random_uuid(),
  field_set_id uuid not null references airman_field_sets(id) on delete cascade,
  author_id uuid not null references airman_profiles(id) on delete cascade,
  did text not null,
  worked text not null,
  question text not null,
  at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (field_set_id, author_id)
);
alter table airman_peer_feedback enable row level security;
create policy "airman peer feedback: author" on airman_peer_feedback for all using (author_id = auth.uid()) with check (author_id = auth.uid());

-- Core-seat applications: public form, staff read. Supervisor consent is recorded with a timestamp.
create table airman_applications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  unit text,
  shift text,
  group_pref text check (group_pref in ('A', 'B')),
  goal text,
  answers jsonb not null default '[]',
  supervisor_name text not null,
  supervisor_email text not null,
  supervisor_consent_at timestamptz not null,
  status text not null default 'new' check (status in ('new', 'accepted', 'declined')),
  decided_by uuid references airman_profiles(id),
  decided_at timestamptz,
  at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table airman_applications enable row level security;
create policy "airman applications: staff read" on airman_applications for select using (airman_is_staff());

-- Group A -> Group B version notes.
create table airman_version_notes (
  id uuid primary key default gen_random_uuid(),
  lineup int not null check (lineup between 1 and 8),
  group_name text not null check (group_name in ('A', 'B')),
  version text not null,
  what text not null,
  why text,
  author_id uuid references airman_profiles(id),
  at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table airman_version_notes enable row level security;
create policy "airman version notes: staff" on airman_version_notes for all using (airman_is_staff()) with check (airman_is_staff());

-- Field Manual: drafts are staff-only; published entries are readable by any signed-in member.
create table airman_field_manual (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  research text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  author_id uuid references airman_profiles(id),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table airman_field_manual enable row level security;
create policy "airman field manual: published to members" on airman_field_manual for select using (status = 'published' and auth.uid() is not null);
create policy "airman field manual: staff" on airman_field_manual for all using (airman_is_staff()) with check (airman_is_staff());

grant all on airman_field_sets, airman_peer_feedback, airman_applications, airman_version_notes, airman_field_manual to service_role;
