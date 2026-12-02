# Working in parallel

Two people (each with their own Claude agents) build Daily Touch at the same time. This page lists every dependency between tickets, the recommended split, and the rules that prevent merge conflicts.

## Dependency map

There are three kinds of dependency:
- **Hard:** you can't start until the other ticket is merged.
- **Contract:** you call code from another ticket, but T0 ships a typed **stub**, so you can build and merge without waiting. Behaviour becomes real when the other ticket merges.
- **Testing:** you can write and merge the code, but you need the other ticket (or the dev seed) to try it in the browser.

| Ticket | Hard | Contract (stub from T0) | Testing |
| --- | --- | --- | --- |
| T0 Scaffolding | none | none | none |
| T1 Auth | T0 | none | none |
| T2 Onboarding + ratings | T0 | none | T1 (to log in as a new user and onboard) |
| T3 Profile + card | T0 | `xpToNext` (T2) | T1 (login). Data from the dev seed until T2 merges |
| T4 Drills | T0 | `applyXp` (T2), `getActiveBoosts` / `multiplierFor` (T6) | T1 (login). Real XP once T2 merges, boosts once T6 merges |
| T5 Milestones | T0 | none | T1 (login) |
| T6 Matchday + boosts | T0 | none | T1 (login). 1.5× XP visible once T4 merges |
| T7 Locker Room | T0 | `<PlayerCard>` (T3) | T1 (login). The dev seed gives coins for purchases |
| T8 Integration | T1–T7 | none | none |

**Data dependencies** (one ticket writes rows another reads). None of these block anyone, because the dev seed provides the data:
- T2 writes `profiles`, `user_attributes`, `user_category_ratings` → read by T3, T4, T7 and the T0 layout
- T4 seeds `drills` → read by T4 only
- T7 seeds `cosmetics` → read by T3 (equipped frame) and T7
- T4, T5 and T7 change `profiles.coins` → shown in the T0 layout, T3 and T7

### What a stub means for you
- If you **call** a stub (T4 → `applyXp`), build against its **signature** only. Don't depend on the stub's placeholder behaviour, and don't edit the stub to make your feature work.
- If you **implement** a stub (T2, T3, T6), keep the exported signature exactly as it is. If you can't, stop and tell your teammate before changing it, because the other person's code is compiled against it.
- When the implementing ticket merges, the **calling** ticket's owner re-runs their acceptance criteria marked "once Tn lands".

## Dev seed: test users without T1 or T2
`npm run db:seed:dev` (built in T0) creates two ready-to-use, already-onboarded users, so nobody waits on T2 for data:

| user | position | coins | ratings |
| --- | --- | --- | --- |
| `dev1@dailytouch.test` | striker | 1000 | every attribute 60, overall 60 |
| `dev2@dailytouch.test` | goalkeeper | 0 | every attribute 50, overall 50 |

The password comes from `DEV_SEED_PASSWORD` in `.env.local`. Use `dev2` to check that one user can't see or change another's data (a 404 is expected).

You still need **T1's login page** to sign in through the browser, so **T1 is done immediately after T0** (see the split below).

## Recommended split (Person A / Person B)

The split follows the dependency chains, so almost every contract dependency stays with the same person:

| | Person A: "player & card" | Person B: "training engine" |
| --- | --- | --- |
| 1 | **T0** Scaffolding (blocks everyone) | While T0 is in progress: write drill content for T4 and the pure rating math for T2 in a scratch file (no repo setup needed) |
| 2 | **T1** Auth (small; unblocks B's browser testing) | **T2** Onboarding + rating engine |
| 3 | **T3** Profile + card | **T6** Matchday + boosts |
| 4 | **T7** Locker Room (uses A's own card) | **T4** Drills (uses B's own T2 and T6) |
| 5 | **T8** together | **T5** Milestones, then **T8** together |

Only two dependencies cross between people:
- **B needs A's T1 to log in.** That's why A does it right after T0. It's small.
- **A's T3 shows the ratings B's T2 calculates.** That's data only, covered by the dev seed.

## Merge order
1. **T0** must be merged to `main` before anyone starts T1–T7.
2. **T1** should be merged next, as soon as it's done.
3. Everything else can merge in any order. Contract stubs keep `main` compiling.
4. After **T2** merges, check T4. After **T6** merges, check T4 again (boosts). After **T3** merges, check T7 (the card preview). After **T7** merges, check T3 (the equipped frame).
5. **T8** goes last.

Before opening a PR: `git pull origin main` (or rebase), re-run the definition of done, and fix any conflicts on your branch, not on `main`.

## Shared files: who changes what

| File / area | Rule |
| --- | --- |
| `src/db/schema.ts`, `drizzle/` | **Frozen after T0.** A schema change is its own small PR (schema + `docs/schema.md` + one new migration). **Tell your teammate before you generate a migration.** Two migrations generated at the same time give conflicting Drizzle journal files. If that happens, the PR merged second deletes its migration, rebases and runs `npm run db:generate` again. |
| `src/lib/constants.ts`, `src/lib/api/*`, `src/lib/coins.ts`, `src/lib/dates.ts` | Contracts from T0. Change only in a dedicated PR, after telling your teammate. |
| Exported signatures in `src/lib/ratings`, `src/lib/boosts`, `src/components/player-card` | Contracts. Owners (T2, T6, T3) change only the bodies. |
| `src/components/ui/*` (shadcn) | Anyone may **add** a component with `npx shadcn add <name>`. Don't modify existing ones. If you both add the same component, keep one copy. |
| `package.json`, `package-lock.json` | Expect conflicts when you both add dependencies. Resolve by taking `main`'s lockfile, then running `npm install` again so your dependencies are added back. Never hand-merge the lockfile. |
| `src/db/seed/drills.ts` / `cosmetics.ts` | Owned by T4 / T7 only. |
| `src/app/(app)/layout.tsx` (nav, coin balance) | T0. If a feature needs a nav change, ask. |
| `docs/` | Anyone can fix docs, but a change to **decisions.md** or **api.md** needs both of you to agree, because the other person's agent reads them as rules. |

## Setup timeline: database, keys, hosting
An agent can't create accounts or click through dashboards, so a **person** does these steps.

**Before T0 starts (Person A, about 20 minutes)**
1. Create the **Supabase cloud project**. Invite Person B to the Supabase organization so you both have dashboard access.
2. In Supabase: Auth → Providers → Email → **turn off "Confirm email"**.
3. Copy the project URL, the anon or publishable key, the service-role key and both connection strings (the transaction pooler on port 6543, and direct on 5432) into `.env.local`. T0's agent needs these to run migrations.
4. Both of you: **install Docker Desktop** if you'll run Supabase locally (recommended).

**During T0 (Person A's agent)**
- Builds the schema, runs `db:migrate` and `db:seed` against the cloud project, creates the buckets and writes `.env.example`.
- **Person A** links the GitHub repo to Vercel and pastes the env vars into Vercel (the agent can do this with the Vercel CLI if you're logged in).

**When T0 merges**
- Person A shares the **cloud** `.env.local` values with Person B privately.
- Both: `npm install`, then `npx supabase start` (local). `supabase start` prints **local** keys and URLs, which are the same on every machine and aren't secret. Put those in `.env.local` for day-to-day work, then run `npm run db:reset && npm run db:seed:dev`.
- Keep the cloud values in a separate file (e.g. `.env.cloud`, git-ignored) and switch only when you need to deploy or migrate the cloud DB.

**Vercel, a likely snag:** on the free Hobby plan, a private repo usually only builds deployments for commits by the Vercel account owner. Your teammate's pushes may be blocked or need approval. Options: make the GitHub repo public, have Person A own the Vercel project and merge to `main` (production deploys from `main` then work), or use a Pro trial. Check this during T0, not on demo day.

## Environments
- **Best:** each person runs **local Supabase** (`npx supabase start`, needs Docker) and `npm run db:reset && npm run db:seed:dev`. You can't break each other's data.
- **Without Docker:** you both use the shared cloud project. Per-user data doesn't collide, and the seeds can be run again safely. Only **T0** and **schema PRs** run `db:migrate` against the cloud, and only after the PR is merged to `main`.
- Share the `.env.local` values (Supabase keys, DB URLs) **privately** (DM or a password manager). Never commit them.

## Checklist for starting a ticket (for you or your agent)
1. `git checkout main && git pull`. Check that T0 is merged (`src/lib/constants.ts` exists).
2. `git checkout -b tN-short-name`
3. Read `CLAUDE.md`, then the ticket, then the docs it links to.
4. Look at the ticket's **Depends on** line. For each contract dependency, check whether it's still a stub (if it is, build against the signature).
5. Stay inside your ticket's **Owns** list. If you need a shared contract changed, stop and ask.
6. Run the definition of done, then open a PR titled `TN: <name>`. In the description, say which "once Tn lands" checks you couldn't do yet.

## Telling Claude which ticket to do
A prompt that works for any ticket:
> Implement ticket T4 from `docs/tickets/T4-drills.md`. Follow `CLAUDE.md` and `docs/parallel-work.md`. Work on branch `t4-drills`. Only edit files T4 owns. If something you need from another ticket is still a stub, build against its signature and list it in the PR description.
