-- The module's teaching video (the "verse"), recorded by Nolan.
-- Shape (lib/video.ts): { youtube?: 11-char id, src?: https MP4 url, title, minutes?, recorded? }.
-- The Airman segment keeps its video inside airman_modules.content (jsonb), so it needs no column.
alter table modules add column if not exists video jsonb;
comment on column modules.video is 'Teaching video: {youtube|src, title, minutes?, recorded?}; set by an approved Studiolo self-paced lesson package.';
