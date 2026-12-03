# Database schema

This file is the source of truth for `src/db/schema.ts` (owned by **T0**). Any later change needs its own small PR that updates this file, the Drizzle schema and a new migration together.

- Postgres on Supabase, managed with Drizzle (`drizzle-kit generate` → SQL migrations in `drizzle/`).
- Column names below are snake_case in the DB. In Drizzle and TypeScript they are camelCase (`price_coins` → `priceCoins`).
- `type?` means nullable. Everything else is `NOT NULL`.
- Every `uuid` id defaults to `gen_random_uuid()`.
- **RLS is enabled on every table with no policies.** The app reaches the DB only from the server, through Drizzle with the `postgres` role (which bypasses RLS), so the anon or publishable key can't read tables directly. Authorization happens in route handlers.

## Enums
```sql
create type position_enum as enum
  ('striker', 'left_wing', 'right_wing', 'attacking_mid', 'central_mid', 'defensive_mid',
   'left_wing_back', 'left_back', 'right_wing_back', 'right_back', 'center_back', 'goalkeeper');
create type period_enum as enum ('daily', 'weekly');
```

## Reference tables (seeded by T0, fixed ids)

### stat_categories
| column | type | notes |
| --- | --- | --- |
| id | smallint | **PK**. Fixed values 1–6, not generated. See [decisions.md](decisions.md#categories-and-attributes) |
| slug | text | unique (`physical`, `mental`, …) |
| name | text | display name |

### attributes
| column | type | notes |
| --- | --- | --- |
| id | smallint | **PK**. Fixed values 1–40, not generated |
| category_id | smallint | **FK** → stat_categories.id, `on delete restrict` |
| slug | text | unique (`ball_control`, …) |
| name | text | display name |

### drills (catalog seeded by T4)
| column | type | notes |
| --- | --- | --- |
| id | uuid | **PK** |
| attribute_id | smallint | **FK** → attributes.id, `on delete restrict`; indexed |
| name | text | **unique** (so seeding can upsert by name) |
| description | text | instructions shown to the user |
| points | smallint | XP awarded before boosts; `check (points > 0)` |
| coin_reward | integer | `check (coin_reward >= 0)` |

### cosmetics (catalog seeded by T7)
| column | type | notes |
| --- | --- | --- |
| id | uuid | **PK** |
| name | text | **unique** |
| price_coins | integer | `check (price_coins >= 0)` |
| asset_path | text | object path inside the public `cosmetics` bucket, e.g. `frames/gold.svg` |

## User tables

### profiles
One row per user, created at onboarding (T2). If there's no row, the user hasn't onboarded.
| column | type | notes |
| --- | --- | --- |
| id | uuid | **PK**, **FK** → `auth.users.id` `on delete cascade` (use `authUsers` from `drizzle-orm/supabase`) |
| username | text | **unique**, stored lowercase, `check (username ~ '^[a-z0-9_]{3,20}$')` |
| position | position_enum | |
| coins | integer | default 0, `check (coins >= 0)` |
| overall | smallint | `check (overall between 1 and 99)` |
| equipped_cosmetic_id | uuid? | **FK** → cosmetics.id `on delete set null`. The app checks it's owned (T7) |
| photo_path | text? | object path in the private `avatars` bucket, e.g. `{userId}/avatar.webp` |
| crest_path | text? | team crest in the private `avatars` bucket, e.g. `{userId}/crest.png` |
| skill_moves | smallint | default 2, `check (skill_moves between 1 and 5)`. See [decisions.md](decisions.md#star-ratings) |
| weak_foot | smallint | default 2, `check (weak_foot between 1 and 5)` |

### user_category_ratings
Derived from `user_attributes` (round of the mean). Rewritten by `applyXp`/`recalcUserRatings` in the same transaction.
| column | type | notes |
| --- | --- | --- |
| user_id | uuid | **PK**, **FK** → profiles.id `on delete cascade` |
| category_id | smallint | **PK**, **FK** → stat_categories.id |
| rating | smallint | `check (rating between 1 and 99)` |

PK: `(user_id, category_id)`

### user_attributes
| column | type | notes |
| --- | --- | --- |
| user_id | uuid | **PK**, **FK** → profiles.id `on delete cascade` |
| attribute_id | smallint | **PK**, **FK** → attributes.id |
| rating | smallint | `check (rating between 1 and 99)` |
| xp | integer | default 0, `check (xp >= 0)`. XP collected **toward the next rating point**, not lifetime total |

PK: `(user_id, attribute_id)`

### drill_completions
| column | type | notes |
| --- | --- | --- |
| id | uuid | **PK** |
| user_id | uuid | **FK** → profiles.id `on delete cascade` |
| drill_id | uuid | **FK** → drills.id `on delete restrict` |
| completed_at | timestamptz | default `now()` |

Index: `(user_id, completed_at desc)`

### milestones
| column | type | notes |
| --- | --- | --- |
| id | uuid | **PK** |
| user_id | uuid | **FK** → profiles.id `on delete cascade` |
| title | text | `check (char_length(title) between 1 and 100)` |
| period | period_enum | |
| period_start | date | the day (daily) or the Monday of the week (weekly), in the app time zone (America/New_York) |
| completed | boolean | default false |

Index: `(user_id, period, period_start)`

### matches
| column | type | notes |
| --- | --- | --- |
| id | uuid | **PK** |
| user_id | uuid | **FK** → profiles.id `on delete cascade` |
| played_on | date | |
| minutes_played | smallint | `check between 0 and 150` |
| goals | smallint | `check between 0 and 99` |
| assists | smallint | `check between 0 and 99` |
| shots_on_target | smallint | `check between 0 and 99` |
| dribbles_completed | smallint | `check between 0 and 99` |
| passes_completed | smallint | `check between 0 and 500` |
| tackles_won | smallint | `check between 0 and 99` |
| saves | smallint | default 0, `check between 0 and 99` (goalkeepers) |
| clean_sheet | boolean | default false (goalkeepers) |

Index: `(user_id, played_on desc)`

### user_cosmetics
| column | type | notes |
| --- | --- | --- |
| user_id | uuid | **PK**, **FK** → profiles.id `on delete cascade` |
| cosmetic_id | uuid | **PK**, **FK** → cosmetics.id `on delete restrict` |

PK: `(user_id, cosmetic_id)`

## Relationships
```
auth.users 1─1 profiles
profiles 1─* user_attributes *─1 attributes *─1 stat_categories
profiles 1─* user_category_ratings *─1 stat_categories
profiles 1─* drill_completions *─1 drills *─1 attributes
profiles 1─* milestones
profiles 1─* matches
profiles 1─* user_cosmetics *─1 cosmetics
profiles *─0..1 cosmetics (equipped_cosmetic_id)
```

## Not stored, computed instead
- **Active boosts**: computed from `matches` in the last 7 days (T6). There is no boosts table.
- **Onboarding answers** (background and confidence questions): only used to set starting ratings and stars, then thrown away.
- **Pace** on the card: the mean of Sprint Speed and Acceleration, computed when the card is drawn.

## Changes from the original diagram
These are additions only. No columns were removed or renamed.
- New columns `matches.saves` and `matches.clean_sheet` (goalkeeper stats, used for the Goalkeeping boost)
- New enum value `goalkeeper` in `position_enum`
- `unique` on `stat_categories.slug`, `attributes.slug`, `drills.name`, `cosmetics.name`, `profiles.username`
- Defaults, `check` constraints, indexes and `on delete` behaviour as listed above
- Enum values for `position_enum` and `period_enum`
- Migration `0002_card_depth`: `position_enum` grew to 12 positions (`winger` renamed to `left_wing`, `fullback` to `left_back`, plus `right_wing`, `left_wing_back`, `right_wing_back`, `right_back`); new `profiles` columns `crest_path`, `skill_moves`, `weak_foot`
