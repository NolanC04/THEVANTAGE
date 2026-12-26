-- Module survey answers (26 Dec 2026): the sign-in questions revisited, module growth questions and open questions.
alter table feedback add column if not exists answers jsonb not null default '{}'::jsonb;
