-- Paideia 1-on-1: by application, read by Nolan. DRAFT (8 Dec 2026). Not applied to production until Nolan approves.
create table if not exists one_on_one_applications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  age_range text,
  where_now text not null,
  where_headed text not null,
  why_now text not null,
  status text not null default 'new' check (status in ('new','accepted','declined','waitlist')),
  created_at timestamptz not null default now()
);
-- Service role only: no public policy, so the anon and authenticated roles cannot read or write.
alter table one_on_one_applications enable row level security;
