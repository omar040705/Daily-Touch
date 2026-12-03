# API reference

All routes are Next.js Route Handlers under `src/app/api/**/route.ts`.

## Conventions
- JSON in and out. JSON keys are **camelCase**. Dates are `YYYY-MM-DD`; timestamps are ISO 8601 strings.
- Success: `200` with the resource, `201` when something was created, `204` with no body after a delete or logout.
- **Every error** has this shape (built by `ApiError` and `withApi` in `src/lib/api`):
  ```json
  { "error": { "code": "validation_error", "message": "Human readable", "details": {} } }
  ```
- Standard codes:

| status | code | when |
| --- | --- | --- |
| 400 | `validation_error` | Zod validation failed (`details` = `zodError.flatten()`) |
| 401 | `unauthorized` | not logged in, or wrong credentials at login |
| 403 | `onboarding_required` | logged in but no `profiles` row |
| 403 | `forbidden` | action not allowed (e.g. equipping an item the user doesn't own) |
| 404 | `not_found` | resource missing **or owned by another user** (never reveal that it exists) |
| 409 | `conflict` / a specific code | state conflict (`username_taken`, `already_onboarded`, `insufficient_coins`, `already_owned`, `milestone_limit`, `already_completed`) |
| 429 | `rate_limited` | drill daily limit reached |
| 500 | `internal_error` | unexpected error (log it, return a generic message) |

- **Auth levels:** *Public* = no session needed. *Auth* = `requireUser()`. *Profile* = `requireProfile()` (auth **and** onboarded). Unless stated otherwise, routes need *Profile*.
- Dynamic route `params` are a Promise in current Next.js: `const { id } = await params`.
- Non-UUID `:id` values → `404 not_found`, not a 500.

## Shared types
```ts
type Category = { id: number; slug: CategorySlug; name: string };
type CategoryRating = Category & { rating: number };
type Cosmetic = { id: string; name: string; priceCoins: number; assetUrl: string };
type ActiveBoost = {
  categoryId: number; categorySlug: CategorySlug;
  multiplier: number;          // 1.5
  sourceMatchId: string;
  expiresOn: string;           // YYYY-MM-DD, inclusive
};
type ProfileDto = {
  id: string; username: string; position: Position;
  coins: number; overall: number;
  photoUrl: string | null;                 // signed URL
  crestUrl: string | null;                 // signed URL of the team crest
  skillMoves: number; weakFoot: number;    // 1–5 stars
  equippedCosmetic: Cosmetic | null;
};
```

---

## Auth & onboarding

### `POST /api/auth/register` (Public) · T1
Body: `{ email: string (email), password: string (min 8) }`
→ `201 { userId: string }`. The session cookie is set (email confirmation is off).
Errors: `400`; `409 conflict` if the email is already registered.

### `POST /api/auth/login` (Public) · T1
Body: `{ email, password }`
→ `200 { userId: string, hasProfile: boolean }`. The session cookie is set.
Errors: `400`; `401 unauthorized` (same message for any bad credentials).

### `POST /api/auth/logout` (Auth) · T1
→ `204`, cookie cleared.

### `POST /api/profile/onboarding` (Auth) · T2
Body:
```ts
{ username: string /* ^[A-Za-z0-9_]{3,20}$, stored lowercased */,
  position: Position,
  experience: 'lt1' | '1to3' | '3to5' | '5plus',
  frequency: '0to1' | '2to3' | '4plus',
  level: 'recreational' | 'school' | 'club' | 'academy',
  answers: Partial<Record<QuestionId, 1 | 2 | 3 | 4 | 5>>, // confidence per question
  skillMoves: 1 | 2 | 3 | 4 | 5,   // confidence → starting stars
  weakFoot: 1 | 2 | 3 | 4 | 5 }
```
`QuestionId` is an id from `QUESTIONS` in `src/lib/ratings/questionnaire.ts`. Every question asked for the chosen position (`questionsFor(position)`) must be answered, or it's a `400` with the missing ids under `answers.<id>`. Answers to questions that position isn't asked are ignored.
→ `201 { profile: { id, username, position, overall } }`. The client then goes to `/profile`. This is deliberately not the full `GET /api/profile` body, so T2 doesn't depend on T3's code.
Errors: `400`; `409 already_onboarded`; `409 username_taken`.

## Profile & stats (T3)

### `GET /api/profile`
→ `200 { profile: ProfileDto, categories: CategoryRating[] }` (categories ordered by id)

### `PUT /api/profile/photo`
`multipart/form-data` with field `photo` (jpeg/png/webp, ≤ 2 MB).
→ `200 { photoUrl: string }`
Errors: `400 validation_error` (missing file, wrong type, too large).

### `PUT /api/profile/crest`
`multipart/form-data` with field `crest` (jpeg/png/webp, ≤ 2 MB).
→ `200 { crestUrl: string }`
Errors: `400 validation_error` (missing file, wrong type, too large).

### `DELETE /api/profile/crest`
→ `204`. Removes the crest; the card shows the default emblem again.

### `POST /api/profile/stars`
Body: `{ kind: 'skillMoves' | 'weakFoot' }`. Raises that rating by one star ([rules](decisions.md#star-ratings)).
→ `200 { kind, stars: number, coins: number /* new balance */ }`
Errors: `400`; `409 star_locked` (attribute target not met, or already 5★); `409 insufficient_coins`.

### `GET /api/stats/attributes`
→ `200`
```ts
{ categories: Array<CategoryRating & {
    attributes: Array<{ id: number; slug: string; name: string; rating: number; xp: number; xpToNext: number }>
} > }
```
At a rating of 99, `xpToNext` is `0`.

## Drills (T4)

`DrillDto = { id, name, description, points, coinReward, attribute: { id, slug, name }, category: Category, boosted: boolean }`
(`boosted` = the user has an active boost for the drill's category)

### `GET /api/drills?category=<slug>&attribute=<slug>`
Both filters are optional; when both are given, they combine with AND. An unknown slug → `400`.
→ `200 { drills: DrillDto[] }` sorted by category id, then attribute id, then name.

### `GET /api/drills/:id`
→ `200 { drill: DrillDto, completionsToday: number, dailyLimit: number, activeBoost: ActiveBoost | null }`

### `POST /api/drills/:id/complete`
No body.
→ `201`
```ts
{ completion: { id: string; completedAt: string },
  xpAwarded: number, boostApplied: boolean,
  coinsAwarded: number, coins: number,                  // new balance
  attribute: { id: number; oldRating: number; newRating: number; xp: number; xpToNext: number },
  category: CategoryRating,
  overall: number }
```
Errors: `404`; `429 rate_limited` (daily limit).

### `GET /api/drills/history?limit=20&before=<ISO timestamp>`
`limit` is 1–100 (default 20). `before` paginates by `completed_at`.
→ `200 { completions: Array<{ id; completedAt; drill: { id; name }; attribute: { id; slug; name } }>, nextBefore: string | null }`

## Milestones (T5)

`MilestoneDto = { id, title, period: 'daily' | 'weekly', periodStart: string, completed: boolean, rewardCoins: number }`

### `GET /api/milestones?period=daily|weekly`
→ `200 { milestones: MilestoneDto[] }`: current-period milestones only, oldest first.

### `POST /api/milestones`
Body: `{ title: string (1–100, trimmed), period: 'daily' | 'weekly' }`
→ `201 { milestone: MilestoneDto }`
Errors: `400`; `409 milestone_limit`.

### `PATCH /api/milestones/:id`
Body: `{ title?: string, completed?: true }` (at least one field). Sending `completed: false` → `400`.
→ `200 { milestone: MilestoneDto, coinsAwarded: number, coins: number }` (`coinsAwarded` is 0 when only the title changed)
Errors: `404`; `409 already_completed` (completing twice); `409 conflict` (the milestone is from a past period).

### `DELETE /api/milestones/:id`
→ `204`
Errors: `404`; `409 conflict` if it's completed.

## Matchday (T6)

`MatchDto = { id, playedOn, minutesPlayed, goals, assists, shotsOnTarget, dribblesCompleted, passesCompleted, tacklesWon, saves, cleanSheet }`
`MatchInput` = every `MatchDto` field except `id`, with the ranges from [schema.md](schema.md#matches) and `playedOn <= today()` (app time zone, America/New_York). `saves` (default 0) and `cleanSheet` (default false) are optional on POST.

### `GET /api/matches`
→ `200 { matches: MatchDto[] /* newest first */, activeBoosts: ActiveBoost[] }`

### `GET /api/matches/boosts`
→ `200 { boosts: ActiveBoost[] }`
(The static `boosts` segment takes priority over `[id]` in Next.js.)

### `GET /api/matches/:id`
→ `200 { match: MatchDto, triggeredBoost: { categoryId; categorySlug; expiresOn; active: boolean } | null }` (each match gives at most one boost)

### `POST /api/matches`
Body: `MatchInput`
→ `201 { match: MatchDto, boostEarned: ActiveBoost | null }` (the boost this match gives, if it's still active)

### `PATCH /api/matches/:id`
Body: `Partial<MatchInput>` (at least one field)
→ `200 { match: MatchDto }`

### `DELETE /api/matches/:id`
→ `204`

## Locker Room (T7)

### `GET /api/cosmetics`
→ `200 { coins: number, equippedCosmeticId: string | null, cosmetics: Array<Cosmetic & { owned: boolean }> }` sorted by price.

### `POST /api/cosmetics/purchase`
Body: `{ cosmeticId: string (uuid) }`
→ `201 { cosmeticId: string, coins: number }`
Errors: `404`; `409 already_owned`; `409 insufficient_coins`.

### `PATCH /api/profile/equip`
Body: `{ cosmeticId: string | null }` (`null` = unequip)
→ `200 { equippedCosmeticId: string | null }`
Errors: `404` (unknown cosmetic); `403 forbidden` (not owned).
