-- The Dome as a citadel: four cornerstones, a keystone and a capstone beside the given (dome) and chosen (garden).
-- Applied to production 10 Dec 2026 with Nolan's approval. RLS on dome is unchanged: owner only.
alter table dome add column if not exists cornerstones text[] not null default '{}';
alter table dome add column if not exists keystone text;
alter table dome add column if not exists capstone text;
