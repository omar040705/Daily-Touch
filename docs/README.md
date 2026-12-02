# Daily Touch docs

| Doc | What it covers |
| --- | --- |
| [spec.md](spec.md) | Product overview, the problem it solves, the five features |
| [schema.md](schema.md) | All 11 tables: columns, types, constraints, indexes, FK behaviour |
| [decisions.md](decisions.md) | Game rules: categories and attributes, rating formula, XP curve, position weights, onboarding ratings, boosts, coins, milestone rules, cosmetics |
| [api.md](api.md) | Every route: auth, request body, response, error codes |
| [conventions.md](conventions.md) | Folder layout, file ownership, code patterns, commands, env vars, local and cloud setup |
| [parallel-work.md](parallel-work.md) | **Two people at once:** dependency map, Person A / B split, merge order, shared-file rules, dev test users, how to prompt Claude for a ticket |
| [tickets/](tickets/) | Units of work, written so a fresh agent or teammate can pick one up |

## Tickets

| # | Ticket | Hard dependency | Contract (via stub) | Suggested owner |
| --- | --- | --- | --- | --- |
| T0 | [Scaffolding and foundations](tickets/T0-scaffolding.md) | none | none | A (first) |
| T1 | [Authentication](tickets/T1-auth.md) | T0 | none | A (right after T0; unblocks login for everyone) |
| T2 | [Onboarding and rating engine](tickets/T2-onboarding-ratings.md) | T0 | none | B |
| T3 | [Profile and player card](tickets/T3-profile-card.md) | T0 | `xpToNext` (T2) | A |
| T4 | [Training Ground (drills)](tickets/T4-drills.md) | T0 | `applyXp` (T2), `getActiveBoosts` (T6) | B |
| T5 | [Milestones](tickets/T5-milestones.md) | T0 | none | B |
| T6 | [Matchday and boosts](tickets/T6-matchday-boosts.md) | T0 | none | B |
| T7 | [Locker Room (cosmetics)](tickets/T7-locker-room.md) | T0 | `<PlayerCard>` (T3) | A |
| T8 | [Integration, QA and polish](tickets/T8-integration-qa.md) | T1–T7 | none | both |

Every ticket except T0 and T1 also needs **T1 merged to test in the browser**. See [parallel-work.md](parallel-work.md) for the full map.

```
T0 ──┬─ T1
     ├─ T2 ─┐
     ├─ T3  │  (T4 calls T2's applyXp and T6's getActiveBoosts through the
     ├─ T4 ◄┤   stubs T0 ships, so it never waits on them)
     ├─ T5  │
     ├─ T6 ─┘
     └─ T7
            └─ T8
```

## How the tickets stay independent
1. **T0 freezes the shared contracts**: the full schema, the seeded categories and attributes, API helpers, `adjustCoins`, date helpers and typed **stubs** for every function that crosses feature lines (`lib/ratings`, `lib/boosts`, `<PlayerCard>`).
2. Each feature ticket **owns** a set of folders (listed in the ticket and in [conventions.md](conventions.md#file-ownership)) and doesn't edit anyone else's.
3. Server pages read data by calling their own feature's `lib/` functions, not other features' API routes.
