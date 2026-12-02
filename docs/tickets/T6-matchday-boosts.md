# T6: Matchday and boosts

**Depends on:** T0 (hard). T1 for browser login. Test the goalkeeper form as `dev2`. · **Depended on by:** T4 calls `getActiveBoosts` / `multiplierFor`, so **keep the signatures**. The "1.5× XP on drills" check needs T4 merged. · **Size:** M · **Suggested owner:** Person B

## Goal
Users log, view, edit and delete matches. Good performances give **training boosts** (1.5× drill XP in a category for 7 days), computed from match data. Implement `src/lib/boosts` so drills (T4) pick them up automatically.

## Read first
[decisions.md: Boosts, Time](../decisions.md#boosts-matchday), [api.md: Matchday](../api.md#matchday-t6), [schema.md: matches](../schema.md#matches), [spec.md: Matchday](../spec.md#4-matchday-match-stats)

## Owns
The code **inside** `src/lib/boosts/**` (keep T0's exported signatures), `src/app/(app)/matchday/**`, `src/app/api/matches/**`, `src/lib/matches/**`

## Must not touch
The exported signatures in `src/lib/boosts/index.ts` (T4 depends on them). Drill code.

## Tasks

### Boost engine (`src/lib/boosts`)
- `rules.ts`: the **ordered** rule list from decisions.md as data, e.g. `[{ categorySlug: 'goalkeeping', test: … }, { categorySlug: 'mental', test: (m) => m.goals + m.assists >= 2 }, …]`. The array order is the priority.
- `boostCategoryFor(match)` → `CategorySlug | null` (pure): the first rule that matches, or `null`.
- `computeBoosts(matches, today)` (pure): for every match with a non-null `boostCategoryFor`, `expiresOn = addDays(playedOn, BOOST_DAYS)`. Keep only boosts where `playedOn <= today <= expiresOn`. Remove duplicates per category, keeping the latest `expiresOn` (tie → the latest match). Return them sorted by category id, with `multiplier = BOOST_MULTIPLIER`.
- `getActiveBoosts(tx, userId, today = today())`: load the user's matches where `played_on >= addDays(today, -BOOST_DAYS)`, then `computeBoosts`.
- `multiplierFor(boosts, categoryId)` → `1.5` if boosted, otherwise `1`.
- **Unit tests:** each rule's threshold just under and at the limit; the window edges (day D, D+7 active; D+8 inactive; a future match ignored); no stacking (two scoring matches → one Shooting boost with the later expiry); two matches with different categories → two boosts; **priority** (each example from decisions.md gives the category listed there; a match that meets several rules gives only the highest-priority one); goalkeeping from `saves >= 3`; `cleanSheet` triggers only when `minutesPlayed >= 60`; a match meeting no rule → no boost.

### API (`src/lib/matches/{queries,service,schemas}.ts`)
- Zod `MatchInput` with the ranges from schema.md and `playedOn` ≤ `today()`. For PATCH, use `.partial()` and require at least one field.
- `GET /api/matches` (newest first, plus `activeBoosts`), `GET /api/matches/boosts`, `GET /api/matches/:id` (with `triggeredBoost` and an `active` flag, or `null`), `POST` (returns `boostEarned`, or `null`), `PATCH`, `DELETE`. A match that isn't the user's → 404.

### UI
- `/matchday`: an "Active boosts" strip (category, ×1.5, "expires Dec 9") above the match history (date, minutes, G/A, and so on). A "Log match" button.
- `/matchday/new`: the form (date defaults to today; number inputs with min and max). Show a "Goalkeeping" section (saves, a clean-sheet checkbox) when the user's position is `goalkeeper`; for everyone else, put it behind a "Played in goal?" toggle. On success, show "You earned: Shooting boost until …" or "No boost this time".
- `/matchday/[id]`: details, the boost this match triggered (if any), Edit (same form) and Delete with a confirm step.

## Acceptance criteria
- [ ] Logging a match with 1 goal today → `GET /api/matches/boosts` includes Shooting with `expiresOn = today + 7`.
- [ ] Logging a 90-minute clean sheet → Goalkeeping boost. A clean sheet with 30 minutes played → no Goalkeeping boost.
- [ ] Logging a match with 2 goals → only Mental is boosted, not Shooting.
- [ ] Editing that match to 0 goals (and fewer than 3 shots on target) or deleting it → the Shooting boost is gone.
- [ ] A future `playedOn` → 400. Out-of-range stats → 400.
- [ ] Once T4 is merged, a Shooting drill gives 1.5× XP while the boost is active.
- [ ] Unit tests pass. Definition of done passes.

## Out of scope
Opponent or team info, season stats or charts (a nice extra for T8 if there's time).
