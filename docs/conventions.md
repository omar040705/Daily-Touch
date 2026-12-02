# Conventions

## Stack
- **Next.js** (latest stable, App Router, `src/` dir, TypeScript `strict`), **React**
- **Tailwind CSS** + **shadcn/ui** for styling and components. T0 runs `shadcn init` and adds the base components. Later tickets add other shadcn components with `npx shadcn add <name>` (these land in `src/components/ui/`; adding a new component there is fine, but don't change existing ones). Don't add another UI library.
- **Drizzle ORM** + `postgres` (postgres-js) driver, **drizzle-kit** for migrations
- **Supabase**: Postgres, Auth (`@supabase/ssr`, `@supabase/supabase-js`), Storage
- **Zod** for validating every request body and query string
- **Vitest** for unit tests
- **npm** as package manager
- Deployed on **Vercel**

## Folder layout
```
src/
  app/
    page.tsx                       landing; logged-in users redirect to /profile         (T0)
    (auth)/login/page.tsx                                                                 (T1)
    (auth)/register/page.tsx                                                              (T1)
    onboarding/page.tsx            needs a session, no profile                            (T2)
    (app)/layout.tsx               nav shell; redirects to /onboarding if no profile     (T0)
    (app)/profile/...                                                                     (T3)
    (app)/training/...             /training, /training/[id], /training/history          (T4)
    (app)/milestones/...                                                                  (T5)
    (app)/matchday/...             /matchday, /matchday/new, /matchday/[id]              (T6)
    (app)/locker-room/...                                                                 (T7)
    api/auth/...                                                                          (T1)
    api/profile/onboarding/route.ts                                                       (T2)
    api/profile/route.ts, api/profile/photo/route.ts, api/stats/...                      (T3)
    api/drills/...                                                                        (T4)
    api/milestones/...                                                                    (T5)
    api/matches/...                                                                       (T6)
    api/cosmetics/..., api/profile/equip/route.ts                                        (T7)
  db/
    index.ts                       drizzle client `db`, types `Db`, `Tx`, `DbOrTx`       (T0)
    schema.ts                                                                             (T0, frozen)
    seed/index.ts                  runs every seed file in order; idempotent             (T0)
    seed/reference.ts              categories + attributes                               (T0)
    seed/drills.ts                                                                        (T4; T0 ships an empty array)
    seed/cosmetics.ts                                                                     (T7; T0 ships an empty array)
    seed/dev-users.ts              test users dev1/dev2 for local testing                (T0)
  lib/
    constants.ts                   CATEGORIES, ATTRIBUTES, POSITIONS, limits, rewards    (T0)
    dates.ts                       day/week helpers in the app time zone (America/New_York) (T0)
    coins.ts                       adjustCoins                                           (T0)
    api/                           ApiError, withApi, requireUser, requireProfile, parseBody, parseQuery (T0)
    supabase/                      server.ts, client.ts, admin.ts (service role), middleware.ts (T0)
    storage.ts                     signedAvatarUrl, cosmeticPublicUrl                    (T0)
    ratings/                       stubs from T0, implemented by T2
    boosts/                        stubs from T0, implemented by T6
    profile/  drills/  milestones/  matches/  cosmetics/    feature logic (owner ticket)
  components/
    ui/                            shared primitives                                     (T0)
    player-card/                   <PlayerCard>: placeholder from T0, real one from T3
  middleware.ts                    (proxy.ts on Next.js 16+) session refresh + login redirect (T0)
drizzle/                           generated SQL migrations                              (T0; later only with a schema PR)
supabase/                          Supabase CLI config, if using local dev               (T0)
```

## File ownership
- A ticket may create and edit only the files it owns (see above and the ticket's **Owns** list).
- `src/db/schema.ts`, `src/lib/constants.ts`, `src/lib/api/*`, `src/lib/coins.ts`, `src/lib/dates.ts`, and the **exported signatures** in `src/lib/ratings/index.ts` and `src/lib/boosts/index.ts` are **contracts**. Changing them needs its own PR that also updates the docs.
- T2 owns the code **inside** `src/lib/ratings`; T6 owns the code inside `src/lib/boosts`; T3 owns the code inside `src/components/player-card`. None of them may change the exported signatures.

## Code patterns

### Route handler
```ts
// src/app/api/drills/[id]/complete/route.ts
import { withApi, requireProfile } from '@/lib/api';
import { completeDrill } from '@/lib/drills/service';

export const POST = withApi(async (_req, { params }) => {
  const { userId } = await requireProfile();
  const { id } = await params;
  return Response.json(await completeDrill(userId, id), { status: 201 });
});
```
- Route handlers stay thin: auth, parse and validate, call a function in `src/lib/<feature>/`, return.
- Business logic goes in `src/lib/<feature>/service.ts` (writes) and `queries.ts` (reads).
- **Server components** call `queries.ts` directly. Don't `fetch` your own API from the server.
- **Client components** make changes with `fetch('/api/...')`, then call `router.refresh()`.

### Data access
- Always filter user-owned rows by `userId` from the session. If a row with `:id` belongs to someone else, return `404`, not `403`.
- Use `db.transaction(async (tx) => …)` for any write to more than one table or any coin change. Pass `tx` into the helpers (`applyXp`, `adjustCoins`, `getActiveBoosts`).
- Don't use the Supabase JS client for DB queries. Use it only for Auth and Storage.

### Validation
- Every body and query string goes through a Zod schema with `parseBody(req, schema)` or `parseQuery(req, schema)`, which throw `ApiError(400, 'validation_error')`.
- Keep Zod schemas next to their feature (`src/lib/<feature>/schemas.ts`).

### Naming
- Files: kebab-case. Components: PascalCase. DB: snake_case. TypeScript and JSON: camelCase.
- DTO mappers (`toMatchDto(row)`) live in the feature's lib folder.

### Tests
- Vitest, files named `*.test.ts` next to the code.
- Pure logic **must** have unit tests (ratings math, boost calculation, date helpers, milestone rules).
- DB-backed integration tests are optional. If you write them, use the local Supabase DB.

## Commands (defined in T0)
| command | does |
| --- | --- |
| `npm run dev` | Next dev server |
| `npm run build` | production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest (run once) |
| `npm run db:generate` | `drizzle-kit generate` (new migration from schema.ts) |
| `npm run db:migrate` | apply migrations to `DIRECT_URL` |
| `npm run db:seed` | run `src/db/seed/index.ts` (idempotent upserts) |
| `npm run db:seed:dev` | create the test users `dev1` and `dev2` (needs `ALLOW_DEV_SEED=true`); see [parallel-work.md](parallel-work.md#dev-seed-test-users-without-t1-or-t2) |
| `npm run db:reset` | local only: reset the DB, migrate, seed |

**Definition of done for every ticket:** `npm run lint && npm run typecheck && npm test && npm run build` all pass, and the ticket's acceptance criteria were checked by hand in the browser or with curl.

## Environment variables
`.env.local` (never committed). `.env.example` lists them all.

| var | where | used for |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | client + server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | client + server | anon or publishable key (Auth only; RLS blocks table access) |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | Storage uploads and signed URLs (`src/lib/supabase/admin.ts`) |
| `DATABASE_URL` | server | app queries. On Vercel use the **transaction pooler** (port 6543) with `prepare: false` |
| `DIRECT_URL` | local / CI | migrations (direct connection, port 5432) |
| `DEV_SEED_PASSWORD` | local only | password for the `dev1` / `dev2` test users |
| `ALLOW_DEV_SEED` | local only | must be `true` for `db:seed:dev` to run. Never set it on Vercel |

## Environments
- **Local (recommended for agents):** Supabase CLI (`npx supabase start`, needs Docker) gives each developer or agent their own Postgres, Auth and Storage, so parallel work doesn't collide. Migrate and seed it with `npm run db:reset`.
- **Shared cloud project:** used by Vercel preview and production deploys. Only apply migrations there from `main` (T0 documents how).
- If Docker isn't available, agents may use the shared cloud DB, but **only run `db:migrate` or `db:seed` if your ticket says so**.

## Git
- One branch per ticket: `t4-drills`, etc. One PR per ticket, titled `T4: Training Ground`.
- Don't commit `.env*` (except `.env.example`).
