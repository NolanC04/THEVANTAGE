-- Live class step: the facilitator pushes one step at a time; learners' phones follow it.
-- Applied to production 10 Dec 2026 with Nolan's approval.
alter table airman_class_sessions add column if not exists step int not null default 0;
alter table airman_class_sessions add column if not exists step_at timestamptz;
