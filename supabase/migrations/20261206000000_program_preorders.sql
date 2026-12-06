-- Program circuit + preorders (6 Dec 2026).
-- A program album can open for preorder before its tracks are published. Preorder albums show
-- their card (cover, word, thesis, outcomes, tracklist titles) on /programs and a paywall page;
-- lessons stay draft until Nolan publishes them.
alter table programs add column if not exists preorder_open boolean not null default false;
alter table programs add column if not exists preorder_price_id text; -- Stripe price; null = reservations only, no charge

-- Each module's outcome line (verb-led), shown as the program's desired learning outcomes.
alter table modules add column if not exists aim text;

create table if not exists preorders (
  id uuid primary key default gen_random_uuid(),
  program_id text not null references programs(id) on delete cascade,
  member_id uuid not null references members(id) on delete cascade,
  status text not null default 'reserved' check (status in ('reserved','paid','refunded','cancelled')),
  stripe_session_id text unique,
  amount_cents int,
  created_at timestamptz not null default now(),
  unique (program_id, member_id)
);
alter table preorders enable row level security;
create policy "preorders: owner reads" on preorders for select using (auth.uid() = member_id);
grant all on preorders to service_role;

create policy "preorder programs" on programs for select using (preorder_open);
