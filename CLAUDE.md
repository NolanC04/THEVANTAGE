# CLAUDE.md — The Vantage

Read `.github/copilot-instructions.md` (project context), `.github/instructions/design.instructions.md` (approved tokens and copy, which supersede the starting tokens) and `docs/build-phases.md` before any task.

## Standing rules (all four repos)

- Own code, no Base44. Next.js + React, Supabase, Vercel, Claude API where AI is used.
- Preview first. Never merge to main or deploy production without Nolan's approval.
- Admin-judgment gate: nothing ships without approval and a named author of record. Studiolo imports land as drafts.
- No fabrication: no lorem ipsum, invented stats, fake testimonials, prices or dates. Gaps render as `[NOLAN: …]` / `[BRACKETS]`.
- No streaks, points, XP, badges or leaderboards.
- Loud failure: one silent retry, then a visible error with a Retry button. A failed load never shows as empty data.
- Nonpartisan. No military branding or rank; no implied DoD/Air Force endorsement.
- AAPEX is named publicly on Home (keystone advert, approved 8 Dec 2026), Organizations (licensed program), the military/veteran tier, and its own album. Every other published piece is checked by `lib/rules.ts`.
- No clinical language. Footer keeps the non-clinical disclaimer and the 988 line.
- The Almanac is private to the member (RLS: owner only, no facilitator/admin policy).
- Almanac readings are written in the background and stay hidden until the program is complete (self-paced: every module sealed; cohort: graduation). A revealed program reading is sealed as it stood; later programs feed the joint Almanac. Admin actions may trigger computation but never read or show a reading.
- Locked prompts live in NolanC04/SIGNETOPS. GENE's prompt is fetched at runtime (`lib/model-door.ts`); never copy prompt text here.

## The Airman Vantage (`/airman`, internal name)

The facilitated, free military segment, merged from the Airman Apex repo on 24 Nov 2026. The March 2027 pilot cohort runs here. Publicly it is labelled **Military and veterans**; "The Airman Vantage" is never shown to members.

- Code: `app/airman`, `app/api/airman`, `lib/airman`, `components/airman`, `scripts/airman`, `tests/airman`. Docs: `docs/airman/` (its own design tokens, build phases and pilot content). Read `docs/airman/copilot-instructions.md` before changing it.
- Its own shell: parchment theme scoped to `.airman` (`app/airman/airman.css`); The Vantage's nav, prices and footer live in `app/(site)/layout.tsx` and never render inside the segment. **No paid offer, price, checkout or upsell inside `/airman`.**
- Shared database, separate tables: every segment table is `airman_*` (`lib/airman/store.ts` adds the prefix). One Supabase login; segment roles live in `airman_profiles`, apart from The Vantage's `members`.
- Its rules still hold inside the segment: Almanac private to the owner, class wall and Bridge gate on the server and in RLS, feedback anonymous below 5 responses, Military Crisis Line on request screens, GENE validation (`gene_reads`, blind raters at `/airman/rate`), no unit tooling (that lives in NolanC04/UNITTOOLS).
- Pilot data is research data: never copy `airman_*` rows into The Vantage's civilian tables or reports.

## Code map

| Path | What |
|---|---|
| `lib/store.ts` | The one data door: Supabase (service role) or the local `.data/store.json` dev store |
| `lib/auth.ts` | Supabase magic link + Google; dev sign-in only when Supabase is unset and not production |
| `lib/access.ts` | Server-side gates for modules and library items |
| `lib/rules.ts` | Public rules re-run on publish |
| `lib/studiolo-package.ts` | `studiolo.vantage/1` schema + HMAC verify (see `docs/contracts/`) |
| `lib/publish.ts` | Draft → published, with author of record |
| `lib/model-door.ts` | The only Claude caller; sealed-lane block; locked prompt fetch |
| `lib/stripe.ts`, `app/api/stripe/webhook` | Tiers come from Stripe webhooks only |
| `lib/idme.ts` | ID.me group verification; stores outcome only |
| `lib/almanac/` | The Almanac as a reading: `instruments.ts` (each program's questions, placed in modules; draft until approved), `score.ts` (reading + joint reading, pure), `completion.ts` (self-paced vs cohort completion), `service.ts` (background refresh, reveal, cohort graduation) |
| `supabase/migrations/` | Schema + RLS |

## Checks before a PR

`npm run typecheck && npm run lint && npm test && npm run build`

## Supabase agent tooling

- Project: `madpnucrcglbmokzguyy` (us-east-2, Postgres 17), the account's only project. It belongs to this repo (The Vantage and the `airman_*` segment).
- `.claude/settings.json` enables the official Supabase plugin (MCP server + `supabase` and `supabase-postgres-best-practices` skills) for anyone who trusts this folder.
- The MCP server reaches production directly. Schema and RLS changes go in `supabase/migrations/` through a PR, not `apply_migration` on the live project. Test live changes on a Supabase branch. Read-only SQL and advisors are fine.
