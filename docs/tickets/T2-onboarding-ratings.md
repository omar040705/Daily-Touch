# T2: Onboarding and rating engine

**Depends on:** T0 (hard). T1 for browser testing only: the rating engine is pure functions with unit tests and needs no login. To try onboarding before T1 merges, call the API with a session, or wait for T1. · **Depended on by:** T4 calls `applyXp`; T3 calls `xpToNext` (both through stubs; **keep the signatures**). · **Size:** M · **Suggested owner:** Person B

## Goal
1. Implement the rating engine in `src/lib/ratings`: pure math plus the DB-writing `applyXp` and `recalcUserRatings`.
2. Build onboarding: a new user fills in a form and gets a profile with starting ratings.

## Read first
[decisions.md: Ratings, XP curve, Onboarding](../decisions.md#ratings), [schema.md](../schema.md), [api.md: onboarding](../api.md#post-apiprofileonboarding-auth--t2)

## Owns
The code **inside** `src/lib/ratings/**` (keep the exported signatures from T0), `src/lib/onboarding/**`, `src/app/onboarding/**`, `src/app/api/profile/onboarding/**`

## Must not touch
The exported signatures in `src/lib/ratings/index.ts`, the schema and constants. Anything under `src/lib/profile` or `src/app/api/profile/route.ts` (T3). Onboarding returns its own small response (see api.md), so it doesn't need T3's code.

## Tasks

### Rating engine (`src/lib/ratings`)
- `weights.ts`: `POSITION_WEIGHTS: Record<Position, Record<CategorySlug, number>>`, exactly as in decisions.md.
- `xpToNext(r)`: `30 + 3 * max(0, r - 40)`. Return 0 when `r >= 99`.
- `computeStartingRatings(input)`: base, position adjustment and clamp, as in decisions.md. Returns 40 entries. Remember the outfield goalkeeping exception (fixed 30).
- `computeCategoryRatings(attrs)`: rounded mean for each category, using `ATTRIBUTES` to map attributes to categories.
- `computeOverall(position, categories)`: weighted sum, rounded, clamped to 1–99.
- `applyXp(tx, userId, attributeId, amount)`:
  1. `SELECT … FOR UPDATE` the `user_attributes` row (throw `ApiError(404)` if it's missing)
  2. Run the level-up loop and update the row
  3. Recalculate that category's rating from its attributes and upsert `user_category_ratings`
  4. Recalculate `overall` from all category ratings and the profile's position, then update `profiles.overall`
  5. Return `ApplyXpResult`
- `recalcUserRatings(tx, userId)`: recalculate every category rating and the overall from `user_attributes`.
- Unit tests (Vitest), at least:
  - `xpToNext` at 30 → 30, 40 → 30, 60 → 90, 80 → 150 and 99 → 0
  - A level-up loop that crosses several levels; an attribute at 99 (XP thrown away); the XP remainder carries over
  - `computeStartingRatings` for the lowest inputs (striker) and the highest (center_back): check the clamping and the ±5 adjustment
  - Every row of `POSITION_WEIGHTS` adds up to 1 (±1e-9)
  - Position weighting: changing an outfield player's Goalkeeping rating doesn't change their overall; changing a striker's Defending doesn't either. A center back with high Defending and low Shooting gets a higher overall than a striker with the same category ratings. A goalkeeper's overall follows their Goalkeeping rating.
  - `computeOverall` for one hand-worked example

  Put the level-up loop in a pure helper (e.g. `levelUp(rating, xp, amount)`) so it's easy to test.

### Onboarding
- `POST /api/profile/onboarding`: `requireUser()` (**not** `requireProfile`). Zod-validate the body ([api.md](../api.md#post-apiprofileonboarding-auth--t2)) and lowercase the username. In one transaction:
  - Insert into `profiles` (coins = `STARTING_COINS`, a provisional overall)
  - Insert all 40 `user_attributes` rows from `computeStartingRatings`
  - Insert all 6 `user_category_ratings` rows
  - Call `recalcUserRatings` to set the final overall
  - Errors: a profile already exists → `409 already_onboarded`; unique violation on username → `409 username_taken`
- `/onboarding` page (client form): username, position (a select using `POSITIONS` labels), experience, frequency and level (radio groups with friendly labels like "Less than 1 year"). On success go to `/profile`. If the user already has a profile, redirect to `/profile` on the server.

## Acceptance criteria
- [ ] After onboarding, the DB has 1 profile row, 40 attribute rows and 6 category rows for the user, and they match the formulas.
- [ ] An outfield player's goalkeeping attributes all start at 30. A goalkeeper's start at `base + 5`.
- [ ] A striker gets higher Shooting than Defending at the same inputs.
- [ ] Onboarding twice → 409. A duplicate username → 409 `username_taken`.
- [ ] Calling `applyXp` (from a test or a script) with enough XP raises the rating, recalculates the category and overall, and leaves the right XP remainder.
- [ ] Unit tests pass. Definition of done passes.

## Out of scope
Showing the card (T3), drills (T4).
