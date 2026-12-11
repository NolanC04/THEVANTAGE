-- The Dome as a citadel: four cornerstones, a keystone and a capstone beside the given (dome) and chosen (garden).
-- DRAFT (8 Dec 2026). Not applied to production until Nolan approves. RLS on dome is unchanged: owner only.
alter table dome add column if not exists cornerstones text[] not null default '{}';
alter table dome add column if not exists keystone text;
alter table dome add column if not exists capstone text;
