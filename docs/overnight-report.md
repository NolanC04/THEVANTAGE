# Overnight report: 7–8 Dec 2026

Nothing was merged, nothing went to production, and no migration was applied. Every change is on a branch with a draft PR and a Vercel preview. Production still runs `main` at #13 (deployment `thevantage-i2xjszyd9`).

## Merge order

The three PRs stack, so merge them in order: **#15 → #16 → #17**.

| PR | Branch | What | Preview |
|---|---|---|---|
| [#15](https://github.com/NolanC04/THEVANTAGE/pull/15) | `claude/lineup1-canon` | Lineup 1 canon: name, Reflect · Reveal · Resolve, Vantage branding. Booklets for M01, M09, M17, shown on the module page with checks and print. | https://thevantage-boiqx1alk-nolan-f162.vercel.app |
| [#16](https://github.com/NolanC04/THEVANTAGE/pull/16) | `claude/overnight` | Live class: facilitator pushes run-of-show steps to learners' phones. Canvas gap map. | https://thevantage-gfph3re3a-nolan-f162.vercel.app |
| #17 | `claude/overnight-site` | Schedule a 1-on-1 (Paideia application). Library splits *Bought* from *Kept*. Join a Cohort offers a code or the calendar. Nav renamed to Program Library / Join a Cohort / Schedule a 1-on-1. | Vercel builds it on push |

## What to try on the previews

- `/airman/facilitator/live`: open a lineup class (P1) from Classes & room, then push steps.
- `/airman/app/live`: on a phone, join with that class code and watch the steps follow.
- `/airman/app/m/1`: the M01 booklet sits under the player.
- `/one-on-one`, `/cohort/join`, `/library` (needs #17).

## Decisions waiting on you

1. **Booklet sign-offs.** There are 10 `[NOLAN: sign-off …]` items in the Lineup 1 Booklet doc and in `content/aapex/booklets.json`. The other 21 booklets are not drafted yet; they wait on these.
2. **"Original set of names."** I used the Gratitude set (Gratitude … Physical Resilience). If you meant the Drive titles, see the comment in the Booklet doc.
3. **Database changes.** Two draft migrations are written but not applied:
   - `20261208000000_class_live_step.sql` (live class)
   - `20261208010000_one_on_one_applications.sql` (1-on-1)

   Apply them to a Supabase branch or staging first. Until then, these features work only on the local dev store.
4. **Evening timings.** The live-class times (1700–2035) are a draft.
5. **Site look.** The canvas look (paper, navy, burgundy) conflicts with the dark/gold tokens approved in `.github/instructions/design.instructions.md`. #12 "Survey sheets" is already on `main`. Choose which set governs before the Home rebuild.
6. **AAPEX on Home.** The canvas names AAPEX as the keystone on Home. `lib/rules.ts` allows the name only on Organizations, the military tier and its own album. Lifting that is your call.
7. **Prices and terms.**
   - 1-on-1 terms are `[NOLAN: price, session count and cadence]`.
   - The Nocturnes paywall is not built; it has no product or price.
   - The existing $29, $1,200 and licensing figures were left as they were.
8. **`INQUIRY_TO_EMAIL`** must be set on Vercel. Without it, 1-on-1 applications fail loudly after they are saved.
9. **Full-resolution paintings.** Canva exports are blocked from this environment, so the repo images are 199×112. Export them from Canva yourself and drop them in `public/images`.
10. **Master Plan Tracker.** It has not been updated with tonight's locked decisions yet.

## Still to build (from `docs/canvas-gap.md`)

- Nocturnes paywall
- The 10-step AAPEX course view on the civilian site
- Launchpad for civilian cohorts
- Flyer hooks on the phone
- Supabase Realtime in place of 5-second polling
