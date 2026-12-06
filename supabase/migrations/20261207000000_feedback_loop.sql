-- The feedback loop (7 Dec 2026): a baseline at onboarding and the same five statements after every piece of material.
-- The Vantage and the military segment keep separate tables; pilot rows never move into civilian tables.
-- Owner-only RLS. Staff see group numbers through the server (lib/feedback.ts), never a row per person.

create table intake (
  member_id uuid primary key references members(id) on delete cascade,
  age int check (age between 16 and 99),
  city text, state text,
  supervisor_name text, supervisor_email text,
  motivations text, goals text, skills text, passions text, experiences text, personality text,
  ratings int[] not null,
  at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table intake enable row level security;
create policy "intake: owner only" on intake for all using (auth.uid() = member_id) with check (auth.uid() = member_id);

create table feedback (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references members(id) on delete cascade,
  program_slug text not null,
  module_number int not null,
  ratings int[] not null,
  worth int check (worth between 1 and 7),
  change_text text, fix_text text,
  at timestamptz not null default now(),
  unique (member_id, program_slug, module_number)
);
alter table feedback enable row level security;
create policy "feedback: owner only" on feedback for all using (auth.uid() = member_id) with check (auth.uid() = member_id);

-- Library favorites: purchased and favorited pieces sit at the top of the member's library.
create table favorites (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references members(id) on delete cascade,
  kind text not null check (kind in ('item', 'module', 'program', 'framework')),
  ref text not null,
  at timestamptz not null default now(),
  unique (member_id, kind, ref)
);
alter table favorites enable row level security;
create policy "favorites: owner only" on favorites for all using (auth.uid() = member_id) with check (auth.uid() = member_id);

create table airman_intake (
  user_id uuid primary key references airman_profiles(id) on delete cascade,
  age int check (age between 16 and 99),
  city text, state text,
  supervisor_name text, supervisor_email text,
  motivations text, goals text, skills text, passions text, experiences text, personality text,
  ratings int[] not null,
  at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table airman_intake enable row level security;
create policy "airman intake: owner only" on airman_intake for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table airman_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references airman_profiles(id) on delete cascade,
  program_slug text not null default 'aapex',
  module_number int not null check (module_number between 1 and 24),
  ratings int[] not null,
  worth int check (worth between 1 and 7),
  change_text text, fix_text text,
  at timestamptz not null default now(),
  unique (user_id, module_number)
);
alter table airman_feedback enable row level security;
create policy "airman feedback: owner only" on airman_feedback for all using (user_id = auth.uid()) with check (user_id = auth.uid());
