# Game rules and design decisions

These are the rules the team agreed so tickets can be built independently. Each one names the code that implements it. Changing a rule after T0 means updating this file and the matching constants, not editing them quietly in feature code.

## Time
- Every "day" and "week" is in **one fixed app time zone: `America/New_York`** (`APP_TIME_ZONE` in `src/lib/constants.ts`), chosen by the team. Days reset at **midnight Eastern**, and weeks start on **Monday**. Daylight saving is handled by `Intl`; never hard-code a −5 or −4 offset.
- **All** date logic goes through the helpers in `src/lib/dates.ts` (T0). Nothing else should call `new Date().toISOString().slice(0, 10)` or similar, because that gives the UTC date.
  - `today(): string`: the current date in the app time zone (`YYYY-MM-DD`)
  - `startOfWeek(date: string): string`: the Monday of that date's week
  - `addDays(date: string, n: number): string`: calendar arithmetic on `YYYY-MM-DD` strings
  - `startOfToday(): Date`: the instant (a `timestamptz`) when today began in the app time zone, e.g. 04:00 or 05:00 UTC. Use it to count "today's" rows in `drill_completions`.
  - `toAppDate(instant: Date): string`: the app-time-zone date of a timestamp
- `date` columns (`played_on`, `period_start`) store app-time-zone calendar dates. `timestamptz` columns (`completed_at`) store real instants and are converted with `toAppDate` or compared against `startOfToday()`.
- Users in other time zones get a reset at a different local hour. Per-user time zones are out of scope.

## Categories and attributes
The card has **6 categories and 40 attributes**, as decided by the team.

The ids are **fixed** and seeded by T0 from `src/lib/constants.ts` (`CATEGORIES`, `ATTRIBUTES`). The card label is the code shown on the card.

| cat id | slug | name | card label | attributes (id `slug` Name) |
| --- | --- | --- | --- | --- |
| 1 | `physical` | Physical | PHY | 1 `sprint_speed` Sprint Speed · 2 `acceleration` Acceleration · 3 `strength` Strength · 4 `stamina` Stamina · 5 `jumping` Jumping · 6 `agility` Agility · 7 `balance` Balance · 8 `work_rate` Work Rate |
| 2 | `mental` | Mental | MEN | 9 `composure` Composure · 10 `concentration` Concentration · 11 `decision_making` Decision Making · 12 `positioning` Positioning · 13 `tenacity` Tenacity · 14 `vision` Vision · 15 `reactions` Reactions · 16 `offensive_awareness` Offensive Awareness |
| 3 | `shooting` | Shooting | SHO | 17 `finishing` Finishing · 18 `long_shots` Long Shots · 19 `volleys` Volleys · 20 `penalties` Penalties · 21 `shot_power` Shot Power |
| 4 | `defending` | Defending | DEF | 22 `slide_tackling` Slide Tackling · 23 `stand_tackling` Stand Tackling · 24 `interceptions` Interceptions · 25 `marking` Marking · 26 `defensive_awareness` Defensive Awareness |
| 5 | `technical` | Technical | TEC | 27 `ball_control` Ball Control · 28 `dribbling` Dribbling · 29 `short_passing` Short Passing · 30 `long_passing` Long Passing · 31 `crossing` Crossing · 32 `free_kick_accuracy` Free Kick Accuracy · 33 `heading_accuracy` Heading Accuracy · 34 `curve` Curve |
| 6 | `goalkeeping` | Goalkeeping | GK | 35 `diving` Diving · 36 `handling` Handling · 37 `reflexes` Reflexes · 38 `rush_out` Rush Out · 39 `aerial_reach` Aerial Reach · 40 `distribution` Distribution |

- Every user has all 40 attributes, whatever the position. Outfield players can still train goalkeeping, but it isn't shown on their card (see [The player card](#the-player-card)).
- Categories have different numbers of attributes (5 to 8). A category's rating is the plain mean of its attributes, so a 5-attribute category moves faster per drill than an 8-attribute one.

## Positions
`position_enum`, with labels and card codes from `POSITIONS` in `src/lib/constants.ts`:

| value | label | card |
| --- | --- | --- |
| `striker` | Striker | ST |
| `left_wing` | Left Winger | LW |
| `right_wing` | Right Winger | RW |
| `attacking_mid` | Attacking Midfielder | CAM |
| `central_mid` | Central Midfielder | CM |
| `defensive_mid` | Defensive Midfielder | CDM |
| `left_wing_back` | Left Wing-Back | LWB |
| `left_back` | Left Back | LB |
| `right_wing_back` | Right Wing-Back | RWB |
| `right_back` | Right Back | RB |
| `center_back` | Center Back | CB |
| `goalkeeper` | Goalkeeper | GK |

Migration `0002_card_depth` renamed the old `winger` to `left_wing` and `fullback` to `left_back`, so existing profiles keep a valid position.

## Ratings
Implemented in `src/lib/ratings` (T2).

- **Attribute rating:** integer from 1 to 99.
- **Category rating:** `round(mean(attribute ratings in category))`.
- **Overall:** `round(Σ weight[position][category] × categoryRating)`, clamped to 1–99.

### Position weights
Each row adds up to 1.0. Stored as `POSITION_WEIGHTS` in `src/lib/ratings/weights.ts`.

| position | physical | mental | shooting | defending | technical | goalkeeping |
| --- | --- | --- | --- | --- | --- | --- |
| striker | .20 | .20 | .35 | .00 | .25 | .00 |
| left_wing, right_wing | .30 | .15 | .20 | .00 | .35 | .00 |
| attacking_mid | .10 | .30 | .20 | .00 | .40 | .00 |
| central_mid | .15 | .30 | .05 | .15 | .35 | .00 |
| defensive_mid | .20 | .25 | .00 | .35 | .20 | .00 |
| left_wing_back, right_wing_back | .30 | .15 | .05 | .20 | .30 | .00 |
| left_back, right_back | .25 | .15 | .00 | .30 | .30 | .00 |
| center_back | .25 | .20 | .00 | .45 | .10 | .00 |
| goalkeeper | .10 | .20 | .00 | .00 | .10 | .60 |

**The overall depends on position.** The same six category ratings give different overalls for different positions:
- **Goalkeeping** counts **only for goalkeepers** (weight 0 for every outfield position), so an outfield player's GK rating never affects their overall.
- **Defenders** are mostly rated on **Defending**: 45% for center backs and 30% for full backs, and 0% Shooting for both. Wing-backs trade some Defending (20%) for Physical and a little Shooting.
- **Defensive midfielders** lean on Defending (35%) and Mental (25%).
- **Attacking positions** have 0% Defending. Strikers lean on Shooting (35%), wingers and attacking mids on Technical (35–40%).
- **Goalkeepers** are rated on Goalkeeping (60%), then Mental (20%). Shooting and Defending count 0%.

Unit tests in T2 must check this. For example, raising a striker's Defending rating must leave their overall unchanged.

### XP curve
- `user_attributes.xp` is XP collected **toward the next point**.
- Cost to go from rating `r` to `r + 1`: `xpToNext(r) = 30 + 3 × max(0, r − 40)`. That's 30 XP at a rating of 40 or below, 75 at 55, 90 at 60, 150 at 80 and 174 at 88.
- **Target pace (agreed by the team):** a player doing about 4 medium drills a day in one area should see an attribute go up about once a day, the category about every 5 days and the overall about every 10 days, around a rating of 55. Later ratings take longer. If you change drill points or this curve, keep roughly this pace.
- **`applyXp` algorithm:** `xp += amount`, then `while (rating < 99 && xp >= xpToNext(rating)) { xp -= xpToNext(rating); rating++ }`. At 99, `xp = 0`. One drill can raise a rating by more than one point.
- After any change to an attribute, recalculate its category rating and the overall, in the same transaction.

## Onboarding → starting ratings
Implemented in `computeStartingRatings` and `computeStartingStars` (`src/lib/ratings/math.ts`); the questions live in `src/lib/ratings/questionnaire.ts`. The answers aren't stored.

### Background → base
| input | values → bonus |
| --- | --- |
| `experience` (years playing) | `lt1` +0 · `1to3` +3 · `3to5` +6 · `5plus` +9 |
| `frequency` (sessions per week) | `0to1` +0 · `2to3` +2 · `4plus` +4 |
| `level` | `recreational` +0 · `school` +4 · `club` +8 · `academy` +12 |

`base = 35 + experience + frequency + level` (range 35–60).

### Confidence questions
Every attribute belongs to **exactly one** question (e.g. *pace* → Sprint Speed + Acceleration, *reading the game* → Interceptions, Marking, Defensive Awareness). Each question is answered on a five-step confidence scale, and the more confident the answer, the more points its attributes get:

| answer | Not yet | Getting there | Solid | Strong | Standout |
| --- | --- | --- | --- | --- | --- |
| bonus | −6 | 0 | +7 | +14 | +22 |

- Goalkeepers aren't asked the attacking and outfield-defending questions (finishing, crossing, tackling, …), and only goalkeepers are asked the four goalkeeping questions. A question that isn't asked counts as "Getting there" (0).

### Position modifiers
Added to every attribute in a category (`POSITION_MODIFIERS` in `src/lib/ratings/weights.ts`):

| position | physical | mental | shooting | defending | technical | goalkeeping |
| --- | --- | --- | --- | --- | --- | --- |
| ST | | | +4 | −8 | | |
| LW, RW | +2 | | +2 | −6 | +3 | |
| CAM | | +2 | | −6 | +4 | |
| CM | | +2 | | | +2 | |
| CDM | | +2 | −4 | +4 | | |
| LWB, RWB | +3 | | −5 | +1 | +2 | |
| LB, RB | +2 | | −6 | +3 | | |
| CB | +2 | | −8 | +5 | −2 | |
| GK | | | −10 | −6 | −3 | +4 |

### Result
- Each attribute starts at `clamp(base + confidence bonus + position modifier, 30, 85)`, with `xp = 0`. **85 is the starting attribute ceiling**, so a real strength stands out.
- **Exception:** for outfield positions every goalkeeping attribute starts at **30**.
- **Starting overall ceiling: 80.** If the overall would be higher, every attribute that counts toward it (weight > 0) is lowered by one point at a time until it's 80 or less, which keeps the shape of the player's strengths.
- The category ratings and overall come from those values using the formulas above.
- New profiles start with **0 coins** and no cosmetic equipped.
- The onboarding form shows a live preview of the starting card before it's created.

## The player card
Implemented in `toCardStats` (`src/lib/profile/card-stats.ts`) and `<PlayerCard>`.

- **Outfield players:** PAC · SHO · TEC on the left, MEN · DEF · PHY on the right. **Pace** = `round(mean(Sprint Speed, Acceleration))`; it replaces the Goalkeeping category, which outfield players never see on the card or in the overall breakdown. Pace is display-only: the overall still uses the six categories and their weights.
- **Goalkeepers:** their six goalkeeping attributes instead of categories: DIV (Diving) · HAN (Handling) · DIS (Distribution) on the left, REF (Reflexes) · RUS (Rush Out) · AER (Aerial Reach) on the right.
- Under the position the card shows the **team crest** (or the default emblem) and the **skill moves** and **weak foot** stars.

## Star ratings
Skill moves and weak foot are **1–5 stars** (`profiles.skill_moves`, `profiles.weak_foot`). Rules in `src/lib/stars/rules.ts`.

- **Start:** from the two star questions at onboarding: Not yet 1★, Getting there 2★, Solid 2★, Strong 3★, Standout 4★. **5★ can only be earned.**
- **Upgrading** (`POST /api/profile/stars`): the next star unlocks when the *rounded-down* average of its attributes reaches the target, and then costs coins.
  - Skill moves: Dribbling, Ball Control, Agility, Balance
  - Weak foot: Short Passing, Long Passing, Finishing, Shot Power, Crossing

| next star | 2★ | 3★ | 4★ | 5★ |
| --- | --- | --- | --- | --- |
| attribute average | 50 | 60 | 70 | 80 |
| cost (coins) | 100 | 250 | 500 | 1,000 |

- One star at a time, in a transaction that locks the profile and pays with `adjustCoins`. Stars never go down.

## Drills
- `points`: 10 easy, 20 medium, 35 hard. `coin_reward`: 5 easy, 10 medium, 15 hard.
- Content (seeded by T4): **at least 2 drills for each of the 40 attributes** (80+), each with a short, clear description of how to do it.
- **Daily limit:** each user can complete the same drill at most **3 times per day** (app time zone) (`DRILL_DAILY_LIMIT = 3`). The 4th try returns `429 rate_limited`.
- **XP awarded** = `round(points × multiplier)`, where `multiplier` is the active boost for the drill's category (1 if there is none).
- Coins are **not** boosted.

## Boosts (Matchday)
Implemented in `src/lib/boosts` (T6). Boosts are computed each time from `matches` and never stored.

**Each match gives at most one boost**, chosen by the team. The rules below are checked **in priority order**, and the **first** rule the match meets decides the boosted category. If no rule matches, there's no boost.

| priority | rule | boosted category |
| --- | --- | --- |
| 1 | `saves >= 3` or (`clean_sheet` and `minutes_played >= 60`) | goalkeeping |
| 2 | `goals + assists >= 2` (a decisive game) | mental |
| 3 | `goals >= 1` or `shots_on_target >= 3` | shooting |
| 4 | `tackles_won >= 3` | defending |
| 5 | `assists >= 1` or `passes_completed >= 20` or `dribbles_completed >= 3` | technical |
| 6 | `minutes_played >= 60` | physical |

The order goes from the hardest or most specific achievement to the easiest, so a standout stat wins. Physical is last, so it only applies to a match where nothing else stood out.

Examples:
- 2 goals → Mental (not Shooting)
- 1 goal + 25 passes → Shooting
- 4 tackles + 30 passes → Defending
- 90 minutes and nothing else → Physical
- 20 minutes, no stats → no boost

- `saves` and `clean_sheet` are optional on the match form. They default to `0` / `false` and are shown only when the user's position is `goalkeeper`, but anyone may fill them in, e.g. an outfield player who went in goal.
- `clean_sheet = true` counts only when `minutes_played >= 60`, so a 5-minute cameo doesn't trigger a boost.

- **Multiplier:** 1.5 (`BOOST_MULTIPLIER`).
- **Window:** a boost from a match `played_on = D` is active on days `D` through `D + 7` (inclusive), so it `expiresOn = D + 7`.
- **Several matches:** each match gives its own one boost, so two matches in a week can give two different categories. **No stacking:** if several matches boost the same category, there's still only one 1.5× boost for it, using the latest `expiresOn`.
- Editing or deleting a match changes boosts straight away, because they're recomputed.
- `played_on` can't be in the future (validated in the API).

## Coins
- All balance changes go through `adjustCoins(tx, userId, delta)` in `src/lib/coins.ts` (T0). It runs one atomic `UPDATE profiles SET coins = coins + delta WHERE id = $1 AND coins + delta >= 0 RETURNING coins`. If no row comes back, it throws `ApiError(409, 'insufficient_coins')`.
- Sources: drill completion (`coin_reward`) and milestone claim. Sinks: cosmetic purchase and star upgrades.

## Milestones
Milestones are self-reported: the user types a goal and ticks it off. **The team decided to keep it this way for now.** The schema has no target or reward columns, so these rules limit farming:

> **Known, accepted risk:** a user can tick goals without doing them, which is up to 3×20 + 3×75 ≈ 400 coins a week. If that hurts the economy, either lower `MILESTONE_REWARD` (a one-line change) or move to auto-checked "complete N drills" goals (add `target_count` and `category_id` to `milestones`, and count `drill_completions` in the period).

- Rewards: **daily 20 coins**, **weekly 75 coins** (`MILESTONE_REWARD`).
- A user can create at most **3 daily milestones per day** and **3 weekly milestones per week** (`MILESTONE_LIMIT = 3`). Over the limit → `409 milestone_limit`.
- New milestones are always for the **current** period (`period_start` is set on the server, never sent by the client).
- Completing a milestone (`completed: false → true`) pays the reward **once**, in a transaction with a row lock or a conditional update. It can't be uncompleted.
- **A completed milestone can't be deleted** (`409 conflict`). Otherwise someone could delete it and create a new one to get past the limit.
- Only current-period milestones can be completed. Past-period ones are read-only.
- `GET` returns only current-period milestones.

## Cosmetics
- Cosmetics are card frames. Each asset is an SVG in the public `cosmetics` bucket at `asset_path`. Equipping one puts that frame around the player card.
- Catalog: 19 frames, 3,500 coins in total. T7 seeded the first six; the 13 special designs from the UI revamp were added later, and every price was rebalanced to keep the same total: Silver 40, Gold 80, Breakthrough 100, 7-Day Streak 110, Neon 120, Future Star 130, Matchday MVP 140, Flashback 150, Inform Black 160, Sunday '94 170, Night Session 180, Winter 190, Floodlights 200, Milestone 220, Hero 240, Month's Best 260, Road to 99 300, Icon 340, Prism 370. Each frame's look is defined in `src/components/player-card/variants.ts`, keyed by its slug. "Default" means `equipped_cosmetic_id = null`, which shows the base card.
- Target pace: from drills alone (about 280 coins a week), a new frame every week or two, and the whole shop in about a semester. Keep roughly this pace when you add items or change rewards.
- To add a frame later: add one entry to `COSMETICS` in `src/db/seed/cosmetics.ts` and its SVG, then run the seed and the asset upload. No code changes.
- A cosmetic can only be bought once. Users can only equip items they own. Unequipping sets the column to `null`.

## Storage
| bucket | public | path | written by |
| --- | --- | --- | --- |
| `avatars` | no | `{userId}/avatar.{ext}` and `{userId}/crest.{ext}` (overwrite with upsert) | server-side with the service-role key |
| `cosmetics` | yes | `frames/{slug}.svg` | T7 seed |

- Avatars and team crests: jpeg, png or webp, **≤ 2 MB**. Read through a signed URL valid for 1 hour.
- Cosmetics: read through their public URL.

## Auth
- Supabase Auth with email and password. **Turn off email confirmation** in the Supabase project (Auth → Providers → Email) so sign-up logs the user in immediately.
- Passwords must be at least 8 characters.
- Sessions live in cookies through `@supabase/ssr`.
