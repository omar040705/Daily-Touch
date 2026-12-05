# Daily-Touch
Gamified football (soccer) improvement tracker which tracks drill completion and game stats, allowing amateur players to measure their growth and progress.

What a player can do:
- **Profile**: a FIFA-style player card with 40 attributes in 6 categories and an overall rating, set from a short onboarding quiz. Upload a photo for the card.
- **Training**: complete drills (up to 3 times each per day) to earn XP. A full XP bar raises the attribute by one point, and each drill pays coins.
- **Milestones**: set up to 3 daily and 3 weekly goals and claim them for coins (+20 daily, +75 weekly).
- **Matchday**: log a match. Good stats (goals, tackles, saves and so on) give a 1.5× XP boost to one category for a week.
- **Locker Room**: spend coins on card frames, try them on, equip one.

Game rules are in [docs/decisions.md](docs/decisions.md).

**Production:** https://daily-touch-gray.vercel.app (deploys from `main`)

Stack: Next.js 16 (App Router) + React + TypeScript, Drizzle ORM, Supabase (Postgres, Auth, Storage), Tailwind + shadcn/ui, deployed on Vercel. Project docs are in [docs/](docs/README.md); start with [CLAUDE.md](CLAUDE.md).

## Local setup
Needs Node 20+ and Docker Desktop (running).

```bash
npm install
npx supabase start          # local Postgres, Auth and Storage; prints local URLs and keys
cp .env.example .env.local  # then fill in the values below
npm run db:reset            # reset the local DB, apply migrations, seed reference data
npm run db:seed:dev         # test users dev1 / dev2 (see docs/parallel-work.md)
npm run cosmetics:upload    # upload the card-frame SVGs to the local `cosmetics` bucket
npm run dev                 # http://localhost:3000
```

`.env.local` for local Supabase (these values are the same on every machine and aren't secret):

| var | value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `http://127.0.0.1:44321` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `PUBLISHABLE_KEY` (or `ANON_KEY`) from `npx supabase status` |
| `SUPABASE_SERVICE_ROLE_KEY` | `SERVICE_ROLE_KEY` from `npx supabase status` |
| `DATABASE_URL`, `DIRECT_URL` | `postgresql://postgres:postgres@127.0.0.1:44322/postgres` |
| `DEV_SEED_PASSWORD` | any password (8+ chars) for `dev1@dailytouch.test` / `dev2@dailytouch.test` |
| `ALLOW_DEV_SEED` | `true` (local only, never on Vercel) |

Local Studio (DB browser): http://127.0.0.1:44323. Stop the stack with `npx supabase stop`.

## Commands
| command | does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` / `typecheck` / `test` | ESLint / `next typegen && tsc --noEmit` / Vitest |
| `npm run db:generate` | new migration from `src/db/schema.ts` (schema PRs only, see docs/parallel-work.md) |
| `npm run db:migrate` | apply `drizzle/` migrations to `DIRECT_URL` |
| `npm run db:seed` | upsert categories, attributes, drills, cosmetics (idempotent) |
| `npm run db:seed:dev` | create test users dev1/dev2 (needs `ALLOW_DEV_SEED=true`) |
| `npm run db:reset` | local only: `supabase db reset`, then migrate and seed |
| `npm run cosmetics:upload` | upload `assets/cosmetics/` frames to the `cosmetics` bucket (idempotent). Run again after a reset |

Definition of done: `npm run lint && npm run typecheck && npm test && npm run build`.

## Database and storage
- Migrations live in `drizzle/` and are applied with `drizzle-kit migrate`. `0000_init` creates all 11 tables with RLS enabled (no policies: the app only reaches the DB from the server). `0001_storage_buckets` creates the Storage buckets `avatars` (private, jpeg/png/webp up to 2 MB) and `cosmetics` (public), so local and cloud get them the same way.
- Supabase's own `supabase/migrations` folder isn't used.

## Cloud (shared Supabase project + Vercel)
One-time setup in the Supabase dashboard: **Auth → Providers → Email → turn off "Confirm email"**.

Apply migrations and seed the cloud DB **only from `main`**, after a T0 or schema PR merges:

```bash
# Cloud values live in .env.cloud (git-ignored). --env-file loads them for this command only;
# they take precedence over .env.local.
node --env-file=.env.cloud node_modules/drizzle-kit/bin.cjs migrate
npx tsx --env-file=.env.cloud src/db/seed/index.ts
npx tsx --env-file=.env.cloud scripts/upload-cosmetics.ts   # only when frames in assets/cosmetics/ change
```

Cloud `.env` values (from **Connect** on the Supabase dashboard, type URI):
- `DATABASE_URL`: the **Transaction pooler** string (port 6543).
- `DIRECT_URL`: the **Session pooler** string (same host, port 5432). The "Direct connection" host is IPv6-only and fails on most home/campus networks (`ENOTFOUND`).
- URL-encode the password if it has special characters (`@ # / ? %` …), or the string won't parse.
- `NEXT_PUBLIC_SUPABASE_URL` is the bare `https://<project>.supabase.co` (no `/rest/v1`).

Never run `db:seed:dev` against the cloud DB.

Vercel: import the GitHub repo, and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` (pooler, 6543) for Preview and Production. Don't set `ALLOW_DEV_SEED` or `DEV_SEED_PASSWORD` there.
Env vars are set by hand, not through the Vercel Supabase integration (it doesn't set `DATABASE_URL` and can create a separate Supabase project).

## Releasing
Production deploys automatically when a PR merges to `main`. Before merging:
1. Definition of done passes on the branch.
2. If the PR adds a migration, seed data or frame assets, apply them to the cloud DB from `main` right after the merge (commands above).
3. After the deploy is green, smoke-test https://daily-touch-gray.vercel.app with a fresh account: register → onboarding → a drill → a milestone → a match → buy and equip a frame → log out.
