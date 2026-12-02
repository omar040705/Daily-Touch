# T4: Training Ground (drills)

**Depends on:** T0 (hard). T1 for browser login. Contracts: `applyXp` (T2) and `getActiveBoosts` / `multiplierFor` (T6) through the T0 stubs, so it doesn't wait on either. Test as `dev1` from the dev seed. **After T2 merges:** re-check that ratings go up. **After T6 merges:** re-check the 1.5× boost. · **Size:** L · **Suggested owner:** Person B (who also owns T2 and T6, so all three stay with one person)

## Goal
A drill catalog users can browse and filter, a detail page, a "Complete" action that gives XP (boosted when a boost is active) and coins, and a history list.

## Read first
[decisions.md: Drills, Boosts, Coins](../decisions.md#drills), [api.md: Drills](../api.md#drills-t4), [schema.md](../schema.md), [spec.md: Training Ground](../spec.md#2-training-ground-drills)

## Owns
`src/db/seed/drills.ts` (contents), `src/app/(app)/training/**`, `src/app/api/drills/**`, `src/lib/drills/**`

## Must not touch
`src/lib/ratings/*`, `src/lib/boosts/*`, `src/lib/coins.ts` (call them, don't edit them).

## Tasks

### Content
- Fill `DRILLS` in `src/db/seed/drills.ts`: **at least 2 drills for each of the 40 attributes** (80+), each with a real, doable description (setup, reps, what counts as complete). Use easy, medium and hard values from decisions.md (points 10/20/35, coins 5/10/15). Example: *"Pressure Penalties"* → `penalties`, "Take 10 penalties against a keeper or into a marked corner zone, picking your spot before each run-up. Complete when you've taken all 10 and scored 7 or more.", medium. Mental attributes (composure, concentration, decision making, positioning, tenacity, vision, reactions, offensive awareness) need drills you can actually check, e.g. scanning or reaction games, or a timed small-sided-game focus task. Goalkeeping drills should say what's needed (a partner to shoot or cross, or a rebound wall) and include solo options where possible.
- Make sure `npm run db:seed` loads them and can be run again safely.

### API (`src/lib/drills/{queries,service,schemas}.ts`)
- `GET /api/drills`: optional `category` and `attribute` slug filters (Zod enum of the valid slugs). Join attribute and category. Set `boosted` from `getActiveBoosts`.
- `GET /api/drills/:id`: drill, `completionsToday` (count where `completed_at >= startOfToday()`), `dailyLimit`, `activeBoost` for its category.
- `POST /api/drills/:id/complete`, in **one transaction**:
  1. Load the drill (`404` if missing)
  2. Count today's completions of this drill by this user. If ≥ `DRILL_DAILY_LIMIT`, throw `429 rate_limited`. Take a row lock on the user's profile first (`SELECT … FOR UPDATE`) so two fast clicks can't both get past the limit.
  3. `getActiveBoosts(tx, userId)` → `multiplierFor(boosts, categoryId)` → `xp = round(points × multiplier)`
  4. Insert into `drill_completions`
  5. `applyXp(tx, userId, attributeId, xp)`
  6. `adjustCoins(tx, userId, coinReward)`
  7. Return the response shape from api.md
- `GET /api/drills/history`: paginate by `before` and `limit`; join drill and attribute names.

### UI
- `/training`: filter bar (category tabs, then an attribute select), drill cards (name, attribute, points, coins, a "Boosted ×1.5" badge).
- `/training/[id]`: description, rewards, "Completed today: n/3", a **Complete** button. After completing, show the result ("+20 XP Penalties, 61 → 62, +10 coins") and refresh. Disable the button at the limit.
- `/training/history`: list with "Load more".

### Tests
- Unit-test the pure parts: XP-with-multiplier rounding and the daily-limit check (put the logic in pure helpers).

## Acceptance criteria
- [ ] 80+ drills are seeded and every attribute has at least 2.
- [ ] Filters work. An invalid slug → 400.
- [ ] Completing a drill adds a history row, raises the attribute XP or rating (once T2 lands), updates the category and overall, and adds coins. All of it happens in one transaction: if anything fails, nothing is saved.
- [ ] The 4th completion of the same drill in a day (America/New_York) → 429, and the UI shows it.
- [ ] Once T6 lands, a drill in a boosted category gives `round(points × 1.5)` XP and reports `boostApplied: true`.
- [ ] Definition of done passes.

## Out of scope
User-created drills, training plans or regimens, video content.
