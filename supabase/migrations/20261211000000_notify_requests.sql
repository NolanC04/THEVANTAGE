-- "Notify me" while checkout is closed (11 Dec 2026). DRAFT: not applied to production until Nolan approves.
create table if not exists notify_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  offer text not null check (offer in ('library','cohort','cohort_founding')),
  created_at timestamptz not null default now(),
  unique (email, offer)
);
-- Service role only.
alter table notify_requests enable row level security;
