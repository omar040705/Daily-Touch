# T5: Milestones

**Depends on:** T0 (hard). T1 for browser login. No contract dependencies on other features. Test as `dev1` and `dev2` (other-user 404 checks). · **Size:** M · **Suggested owner:** Person B

## Goal
Users set daily and weekly goals for the current period, tick them off for coins (once only), and can rename or delete goals they haven't completed.

## Read first
[decisions.md: Milestones, Time, Coins](../decisions.md#milestones), [api.md: Milestones](../api.md#milestones-t5), [schema.md: milestones](../schema.md#milestones)

## Owns
`src/app/(app)/milestones/**`, `src/app/api/milestones/**`, `src/lib/milestones/**`

## Must not touch
`src/lib/coins.ts`, `src/lib/dates.ts` (use them).

## Tasks
- `src/lib/milestones/rules.ts` (**pure**, unit-tested):
  - `currentPeriodStart(period, today)` → `today` for daily, `startOfWeek(today)` for weekly
  - `canCreate(existingCountInPeriod)` → `count < MILESTONE_LIMIT`
  - `isCurrent(milestone, today)`
  - `rewardFor(period)` → `MILESTONE_REWARD[period]`
- `GET /api/milestones?period=`: current-period milestones only (either both periods, or the one filtered), oldest first, each mapped to `MilestoneDto` with `rewardCoins`.
- `POST /api/milestones`: Zod `{ title (trim, 1–100), period }`. In a transaction, lock the profile row, count existing milestones for this user, period and `period_start` (completed ones included), and refuse with `409 milestone_limit` at the limit. The server sets `period_start`.
- `PATCH /api/milestones/:id`: Zod `{ title?, completed?: z.literal(true) }` with at least one field. Not found or not owned → 404. If `completed: true`:
  - Not current period → `409 conflict`
  - Do a conditional update: `UPDATE … SET completed = true WHERE id = $1 AND user_id = $2 AND completed = false RETURNING *`. No row returned → `409 already_completed`
  - `adjustCoins(tx, userId, rewardFor(period))`, all in one transaction
  - Return `{ milestone, coinsAwarded, coins }`. When only the title changes, `coinsAwarded: 0` and `coins` is the current balance.
- `DELETE /api/milestones/:id`: 404 if not found or not owned. Completed → `409 conflict`. Otherwise `204`.
- `/milestones` page: two sections (Today, This week), each showing "n/3 used", a create form (title input), and a list with a checkbox to claim (shows "+20 coins"), inline rename, and a delete button (hidden when completed). Claimed goals are crossed out with a "Claimed" badge.

## Acceptance criteria
- [ ] A user can create up to 3 daily and 3 weekly goals. The 4th → 409, and the UI explains why.
- [ ] Completing a goal adds 20 (daily) or 75 (weekly) coins exactly once. A second PATCH → 409. Sending two requests at once doesn't pay twice.
- [ ] A completed goal can't be deleted, so delete-and-recreate can't get past the limit.
- [ ] Yesterday's daily goals don't appear in `GET` and can't be completed.
- [ ] Another user's milestone id → 404 for PATCH and DELETE.
- [ ] Unit tests for `rules.ts` pass. Definition of done passes.

## Out of scope
Auto-tracked goals ("complete 5 drills" checked against data), recurring goals, past-milestone history. If you want auto-tracking later, it needs a schema change.
