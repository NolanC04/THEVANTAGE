-- Nolan's Narrative Vantage: weekly letter drafts and the video outline built from each published letter.
create table if not exists letter_drafts (
  id uuid primary key default gen_random_uuid(),
  week_key text unique,               -- set by the weekly run so one week never drafts twice; null for hand-started drafts
  seed_key text,                      -- which piece of source material it came from, so it is not reused
  seed_title text,
  title text not null,
  body_md text not null,
  status text not null default 'draft' check (status in ('draft','published','discarded')),
  library_slug text,
  video_status text not null default 'none' check (video_status in ('none','building','ready','failed')),
  video_outline text,
  video_error text,
  published_at timestamptz,
  created_at timestamptz not null default now()
);
-- Service role only.
alter table letter_drafts enable row level security;
grant all on table letter_drafts to service_role;
revoke all on table letter_drafts from anon, authenticated;
