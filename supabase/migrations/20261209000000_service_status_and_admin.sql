-- 9 Dec 2026 (applied to production 10 Dec 2026 with Nolan's approval).
-- Service status on both cohort applications; admin console support (remove a person, cohort facilitator and material set).
alter table cohort_applications add column if not exists service text check (service in ('active_duty','guard_reserve','civilian'));
alter table airman_applications add column if not exists service text check (service in ('active_duty','guard_reserve','civilian'));
alter table airman_profiles add column if not exists removed_at timestamptz;
alter table airman_classes add column if not exists facilitator_id uuid references airman_profiles(id) on delete set null;
alter table airman_classes add column if not exists lineups int[] not null default '{}';

-- One row per person per cohort. Layout and page both resolve the profile on a first visit, which could double-insert.
delete from airman_class_members a using airman_class_members b
  where a.class_id = b.class_id and a.user_id = b.user_id and a.created_at > b.created_at;
create unique index if not exists airman_class_members_one_per_cohort on airman_class_members (class_id, user_id);
