# Canvas → code gap map

Source: preview canvas "The Vantage — App Refresh Preview (Survey system)" (artifact 07b6a831), mapped against `app/(site)` and `app/airman` on `claude/overnight`, 8 Dec 2026.

Status key: **Built** = route exists and matches the board's job · **Partial** = route exists, board adds layout or features · **Missing** = no route · **Blocked** = waits on a Nolan decision.

| Board | Existing route | Status | Gap |
|---|---|---|---|
| Main (Home) | `app/(site)/page.tsx` | Partial, Blocked | Canvas order: Program Library entry button, AAPEX keystone ad, Nocturnes card stack, Launchpad, Proof Over Promises. Survey tokens (paper #F2EEE3, navy #1F2A3A, burgundy #6B1E2A, EB Garamond / Barlow Condensed / IBM Plex Mono) conflict with the approved dark/gold tokens in `.github/instructions/design.instructions.md`. Naming AAPEX on Home breaks the `lib/rules.ts` rule (Organizations, military tier and its album only). |
| Programs (Program Library) | `app/(site)/programs` | Partial | Rename to Program Library; AAPEX as primary with "more to explore". |
| Preorder (IDENTITY card) | `app/(site)/programs/[slug]/preorder` | Partial | Dark identity card and cover paintings. Prices are not approved; keep `[NOLAN: price]`. |
| Almanac | `app/airman/app/almanac`, site Almanac | Built | Phase labels now Reflect · Reveal · Resolve (PR #15). |
| Desk (member home) | `app/(site)/account`, `library`, `cohort` | Partial | Library shows owned items only (populates once paid); cohort calendar with details; 1-on-1 as application (no seat reserve); Launchpad tile beige, cohort-only. |
| LaunchpadClass | `app/airman/facilitator/run` (sheets) | Built (this PR) | Live run of show now at `/airman/facilitator/live` and `/airman/app/live`. Civilian cohorts still have no Launchpad route outside `/airman`. |
| AapexCourse (10-step track) | `app/airman/app/m/[n]` | Partial | Module player + booklet exist (PR #15). The 10-step course track view after the paywall is not built for the civilian site. |
| Booklet | `components/airman/Booklet.tsx` | Built (L1 only) | Booklets for M01, M09, M17. 21 modules still need source articles; sign-offs pending. |
| Nocturnes (paywall) | none | Missing | Paywall page with same imagery as program paywalls. No product, price or Stripe price id exists. |
| NocturnesCover | none | Missing (asset) | Cover is a design asset; full-res paintings cannot be exported from Canva here (proxy 403). |
| Onboarding (phone) | `app/(site)/onboarding`, `app/airman/app/start` | Built | Restyle only. |
| Comparison (phone) | `airman` role `comparison` | Built | Restyle only. |
| LaunchpadPhone (steps 0–18) | `/airman/app/live` | Built (this PR) | 19 steps from `lib/airman/runofshow.ts`. Flyer hooks not yet shown on the phone. |
| Facilitator (push to phones) | `/airman/facilitator/live` | Built (this PR) | Polls every 5 s; Supabase Realtime would remove the lag. |
| FreeModule | `app/(site)/begin` | Partial | Restyle to Survey system. |
| Organizations (claims ladder + licensing waitlist) | `app/(site)/organizations` | Partial | Claims ladder layout; licensing waitlist form posts to existing waitlist store. |
| Join a Cohort (code entry or calendar sign-up) | `app/(site)/join`, `app/airman/app/join` | Partial | Site join needs both paths: class code → Launchpad onboarding, or sign up against the calendar. |
| Schedule a 1-on-1 (Paideia application) | none | Missing | Application form like licensing, one-to-one. |

## Order of work

1. Live class (this PR). 2. Site restyle once Nolan approves the Survey tokens over the approved dark/gold set. 3. Nocturnes paywall and 1-on-1 application after prices and copy are approved. 4. Remaining 21 booklets after the L1 sign-offs.
