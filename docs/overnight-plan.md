# Overnight build plan (7–8 Dec 2026)

Nolan's brief (23:35, 7 Dec): research and build overnight to bring the app up to the approved preview canvas
(claude.ai artifact 07b6a831, "The Vantage — App Refresh Preview (Survey system)"), as a Vercel + Supabase build.
He approved deleting or overwriting old code to do it.

## Ground rules that still hold
- Work on branches, one PR per slice, each with a Vercel preview. **No merge to main, no production deploy,
  no migration applied to the production Supabase project** until Nolan approves in the morning.
- CLAUDE.md rules stand: no fabrication (gaps as `[NOLAN: …]`), no clinical language, Almanac owner-only,
  no price or upsell inside `/airman`, pilot data stays in `airman_*`.
- Run `npm run typecheck && npm run lint && npm test && npm run build` before every push.

## Slices, in order
1. **Lineup 1 canon + booklets** — PR #15. Done.
2. **Gap map**: every canvas board against the routes that exist; write `docs/canvas-gap.md`.
3. **Military and veterans segment**:
   - cohort onboarding: code → agreement → T-0 baseline → supervisor → seat (core/open, group A/B) → done;
   - comparison-group sign-up;
   - in-class phone view, phone-first.
4. **Facilitator console**: push the current step to every phone, using Supabase Realtime or polling. Adds a live answer split and the seat grid.
5. **Site, survey system**:
   - Home in canvas order;
   - Organizations: claims ladder and licensing waitlist;
   - free module (M01) landing;
   - Library lists only what's paid;
   - Nocturnes paywall.
6. **Morning report**: `docs/overnight-report.md`, listing what was built, what was stubbed, what needs Nolan, and the preview links.

## Decisions waiting on Nolan (do not guess)
- **AAPEX on Home.** CLAUDE.md names AAPEX publicly only on Organizations, the military tier and its own album. The canvas puts it on Home as the keystone, and `lib/rules.ts` enforces the CLAUDE.md rule. Build Home to the rule and flag it.
- **Sign-offs in the Lineup 1 Booklet doc.** Closing laws, anchors, the Partner Trust Statement, civilian hooks.
- **Baseline scale.** The validated instrument for T-0 hasn't been chosen.
- **Prices**: civilian AAPEX, Nocturnes.
