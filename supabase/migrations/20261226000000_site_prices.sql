-- Advertised prices the admin can edit. A missing row means the starting amount in lib/prices.ts.
create table if not exists site_prices (
  key text primary key,
  dollars int not null check (dollars >= 0 and dollars <= 100000),
  updated_at timestamptz not null default now()
);
-- Service role only.
alter table site_prices enable row level security;
grant all on table site_prices to service_role;
revoke all on table site_prices from anon, authenticated;
