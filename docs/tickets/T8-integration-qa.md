# T8: Integration, QA and polish

**Depends on:** T1–T7 merged (hard) · **Size:** M · **Suggested owner:** both. Split the walkthrough steps, and each person fixes issues in the tickets they built. Also re-run every "once Tn lands" check listed in earlier PR descriptions.

## Goal
Make sure the features work together end to end, close any gaps between tickets, tighten security and ship the production build.

## Read first
All of [docs/](../README.md)

## Owns
Small fixes anywhere, each called out in the PR description. Any schema or contract change still follows the rule in [conventions.md](../conventions.md#file-ownership): update the docs in the same PR.

## Tasks

### End-to-end walkthrough (on the production URL, with a fresh account)
1. Register → onboarding → a card appears with sensible ratings
2. Complete drills → XP bar fills, rating goes up, overall updates, coins increase. The 4th try at the same drill is blocked.
3. Create a daily and a weekly milestone → claim both → +95 coins
4. Log a match with a goal → Shooting boost shows → a Shooting drill gives 1.5× XP → delete the match → the boost is gone
5. Buy a frame → equip it → `/profile` shows it → unequip it
6. Upload a photo → it shows on the card
7. Log out → protected pages redirect, and the APIs return 401

### Security pass
- [ ] Every `/api/*` route except register and login uses `requireUser` or `requireProfile`.
- [ ] No route reads a user id from the body, query or params.
- [ ] Every `:id` route filters by the session user and returns 404 for other users' ids. Test this with two accounts.
- [ ] `SUPABASE_SERVICE_ROLE_KEY` is only imported in server-only modules (search the client bundle).
- [ ] RLS is on for every table. Querying a table with the anon key from the browser console returns nothing.
- [ ] Every coin change goes through `adjustCoins` inside a transaction.

### Polish
- Loading states (`loading.tsx`) and empty states (no matches, no milestones, nothing owned yet)
- Error boundaries (`error.tsx`) for the `(app)` group
- Mobile layout at 375px for every page; nav collapses
- Toasts for coin and XP rewards
- Optional if there's time: overall rating over time on the profile (needs data you can work out from history, or a schema change, so discuss first), match stat totals

### Release
- README: what the app is, the stack, local setup, env vars, how to run migrations and seeds against the cloud DB, the production URL
- Production migrations and seed are up to date; the Vercel production deploy is green

## Acceptance criteria
- [ ] All 7 walkthrough steps pass on production.
- [ ] Every item in the security checklist is checked.
- [ ] Definition of done passes on `main`.
