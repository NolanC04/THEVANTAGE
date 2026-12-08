-- Live class step: the facilitator pushes one step at a time; learners' phones follow it.
-- DRAFT (8 Dec 2026). Not applied to production until Nolan approves.
alter table airman_class_sessions add column if not exists step int not null default 0;
alter table airman_class_sessions add column if not exists step_at timestamptz;
