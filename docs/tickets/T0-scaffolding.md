# T0: Scaffolding and foundations

**Depends on:** none · **Blocks:** every other ticket. Merge it to `main` before anyone starts T1–T7. · **Size:** L · **Suggested owner:** Person A ([parallel-work.md](../parallel-work.md))

## Goal
Set up a working, deployed Next.js + Supabase + Drizzle app with the **whole schema, the reference data and every shared contract** in place, so T1–T7 can be built in parallel without touching each other's files.

## Read first
[spec.md](../spec.md), [schema.md](../schema.md), [decisions.md](../decisions.md), [api.md](../api.md#conventions), [conventions.md](../conventions.md)

## Owns
All of `package.json`, configs (`tsconfig`, eslint, prettier, tailwind, `drizzle.config.ts`, `vitest.config.ts`, `.env.example`), `src/db/**`, `drizzle/**`, `supabase/**`, `src/middleware.ts` (or `proxy.ts`), `src/lib/{constants,dates,coins,storage}.ts`, `src/lib/api/**`, `src/lib/supabase/**`, `src/components/ui/**`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/(app)/layout.tsx`. Also the **initial** stubs in `src/lib/ratings/**`, `src/lib/boosts/**`, `src/components/player-card/**`, and an empty `page.tsx` for every feature route.

## Tasks

### 1. Project setup
- `create-next-app` with TypeScript, App Router, `src/`, Tailwind, ESLint, `@/*` import alias.
- Add: `drizzle-orm`, `postgres`, `drizzle-kit`, `@supabase/ssr`, `@supabase/supabase-js`, `zod`, `vitest`, `tsx` (for running the seed script), `prettier`.
- npm scripts exactly as listed in [conventions.md](../conventions.md#commands-defined-in-t0).
- `.env.example` with every variable from [conventions.md](../conventions.md#environment-variables).
- Run `npx shadcn@latest init`, then add the base components: `button card input select label badge progress dialog sonner` (sonner for toasts), all into `src/components/ui`. Add `<Toaster />` to the root layout.

### 2. Supabase
- Create the cloud project. Turn **off** email confirmation.
- Optional but recommended: `npx supabase init` for local dev; commit `supabase/config.toml`.
- Create the Storage buckets `avatars` (private) and `cosmetics` (public), either through a SQL migration that inserts into `storage.buckets` or with documented manual steps in the README.

### 3. Database
- `src/db/schema.ts`: **every** table, enum, PK, FK, `check`, default, unique and index from [schema.md](../schema.md). For the FK from `profiles.id` to `auth.users.id`, use `authUsers` from `drizzle-orm/supabase`. Enable RLS on every table (`.enableRLS()` or a custom SQL migration).
- Export inferred types: `Profile`, `NewProfile`, `Drill`, `Match`, and so on.
- `src/db/index.ts`:
  ```ts
  export const db = drizzle(postgres(process.env.DATABASE_URL!, { prepare: false }), { schema });
  export type Db = typeof db;
  export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
  export type DbOrTx = Db | Tx;
  ```
  Reuse a single client in dev so hot reload doesn't open too many connections.
- `drizzle.config.ts` uses `DIRECT_URL`. Generate the first migration and commit `drizzle/`.

### 4. Constants and seed
- `src/lib/constants.ts`:
  ```ts
  export const CATEGORIES = [{ id: 1, slug: 'physical', name: 'Physical', label: 'PHY' }, …] as const;   // 6, see decisions.md
  export const ATTRIBUTES = [{ id: 1, categoryId: 1, slug: 'sprint_speed', name: 'Sprint Speed' }, …] as const; // 40
  export type CategorySlug = typeof CATEGORIES[number]['slug'];
  export type AttributeSlug = typeof ATTRIBUTES[number]['slug'];
  export const POSITIONS = [{ value: 'striker', label: 'Striker' }, …] as const;
  export type Position = typeof POSITIONS[number]['value'];
  export const APP_TIME_ZONE = 'America/New_York';
  export const DRILL_DAILY_LIMIT = 3;
  export const BOOST_MULTIPLIER = 1.5;
  export const BOOST_DAYS = 7;
  export const MILESTONE_LIMIT = 3;
  export const MILESTONE_REWARD = { daily: 20, weekly: 75 } as const;
  export const STARTING_COINS = 0;
  export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
  ```
- `src/db/seed/reference.ts` upserts categories and attributes from these constants. `seed/drills.ts` and `seed/cosmetics.ts` export **empty arrays** in the shape their owners will fill:
  ```ts
  export const DRILLS: { name: string; attributeSlug: AttributeSlug; description: string; points: number; coinReward: number }[] = [];
  export const COSMETICS: { name: string; priceCoins: number; assetPath: string }[] = [];
  ```
  `seed/index.ts` upserts all three (drills by `name`, cosmetics by `name`). Running it twice must be safe.
- **Dev seed** `src/db/seed/dev-users.ts`, run with `npm run db:seed:dev`. It creates the two test users from [parallel-work.md](../parallel-work.md#dev-seed-test-users-without-t1-or-t2) with the admin client (`auth.admin.createUser` with `email_confirm: true` and the password from `DEV_SEED_PASSWORD`), plus a `profiles` row, all 40 `user_attributes` and all 6 `user_category_ratings` with the flat ratings listed there. **Don't** call `lib/ratings`, so the dev seed doesn't depend on T2. It's idempotent (skip users that already exist). It refuses to run unless `ALLOW_DEV_SEED=true`, so it isn't run against production by accident. Add `DEV_SEED_PASSWORD` and `ALLOW_DEV_SEED` to `.env.example`.

### 5. Shared helpers
- `src/lib/dates.ts`: `today()`, `startOfWeek(date)`, `addDays(date, n)`, `startOfToday()`, `toAppDate(instant)`, all in `APP_TIME_ZONE` (America/New_York), as specified in [decisions.md](../decisions.md#time). Use `Intl.DateTimeFormat` with `timeZone`; no new date library is needed. Every function that reads "now" takes an optional `now: Date` argument so tests can pin the time. Unit tests:
  - A week that crosses a month or year boundary
  - 11:30 PM Eastern is still "today" (it's already the next day in UTC)
  - `startOfToday()` on a summer day (04:00 UTC) and a winter day (05:00 UTC)
  - The days daylight saving starts and ends
- `src/lib/api/`:
  ```ts
  export class ApiError extends Error { constructor(public status: number, public code: string, message: string, public details?: unknown) }
  export function withApi<C>(handler: (req: Request, ctx: C) => Promise<Response>): (req: Request, ctx: C) => Promise<Response>;
      // catches ApiError → JSON error body; anything else → 500 internal_error (and console.error)
  export async function requireUser(): Promise<{ userId: string }>;                       // 401 unauthorized
  export async function requireProfile(): Promise<{ userId: string; profile: Profile }>;   // 401, or 403 onboarding_required
  export async function parseBody<T>(req: Request, schema: z.ZodType<T>): Promise<T>;     // 400 validation_error
  export function parseQuery<T>(req: Request, schema: z.ZodType<T>): T;
  export const uuidParam: z.ZodString; // use it to turn a bad :id into 404
  ```
- `src/lib/coins.ts`: `adjustCoins(tx: DbOrTx, userId: string, delta: number): Promise<number>`, following [decisions.md](../decisions.md#coins).
- `src/lib/supabase/`: `server.ts` (`createClient()` for server components and route handlers, cookie-based), `client.ts` (browser), `admin.ts` (service-role client, **server-only**, imports `'server-only'`), `middleware.ts` (`updateSession`).
- `src/lib/storage.ts`: `signedAvatarUrl(path: string | null): Promise<string | null>` (1h) and `cosmeticPublicUrl(assetPath: string): string`.

### 6. Typed stubs (the signatures are contracts; owners fill in the bodies)
`src/lib/ratings/types.ts` and `index.ts` (T2 implements):
```ts
export type Experience = 'lt1' | '1to3' | '3to5' | '5plus';
export type Frequency = '0to1' | '2to3' | '4plus';
export type Level = 'recreational' | 'school' | 'club' | 'academy';
export type OnboardingInput = { position: Position; experience: Experience; frequency: Frequency; level: Level };
export type ApplyXpResult = {
  attributeId: number; oldRating: number; newRating: number; xp: number; xpToNext: number;
  categoryId: number; categoryRating: number; overall: number;
};
export function xpToNext(rating: number): number;
export function computeStartingRatings(input: OnboardingInput): { attributeId: number; rating: number }[];
export function computeCategoryRatings(attrs: { attributeId: number; rating: number }[]): { categoryId: number; rating: number }[];
export function computeOverall(position: Position, categories: { categoryId: number; rating: number }[]): number;
export async function applyXp(tx: DbOrTx, userId: string, attributeId: number, amount: number): Promise<ApplyXpResult>;
export async function recalcUserRatings(tx: DbOrTx, userId: string): Promise<{ overall: number }>;
```
The stub bodies can do something simple but type-correct (e.g. `applyXp` just adds `amount` to `xp` and returns the current values), so T4 can run end to end before T2 lands.

`src/lib/boosts/index.ts` (T6 implements):
```ts
export type ActiveBoost = { categoryId: number; categorySlug: CategorySlug; multiplier: number; sourceMatchId: string; expiresOn: string };
export function computeBoosts(matches: Pick<Match, 'id' | 'playedOn' | 'minutesPlayed' | 'goals' | 'assists' | 'shotsOnTarget' | 'dribblesCompleted' | 'passesCompleted' | 'tacklesWon' | 'saves' | 'cleanSheet'>[], today: string): ActiveBoost[]; // stub: []
export async function getActiveBoosts(tx: DbOrTx, userId: string, today?: string): Promise<ActiveBoost[]>;  // stub: []
export function multiplierFor(boosts: ActiveBoost[], categoryId: number): number;                       // stub: 1
```

`src/components/player-card/index.tsx` (T3 implements):
```ts
export type PlayerCardProps = {
  username: string; position: Position; overall: number; photoUrl: string | null;
  categories: { slug: CategorySlug; name: string; rating: number }[];
  frameUrl: string | null;        // equipped cosmetic asset URL; null = default card
  size?: 'sm' | 'md' | 'lg';
};
export function PlayerCard(props: PlayerCardProps): JSX.Element; // placeholder: plain box listing the values
```

### 7. App shell and routing
- `src/middleware.ts` (on Next.js 16+ this file is `src/proxy.ts`): refresh the session on every request. Send unauthenticated requests for `/profile`, `/training`, `/milestones`, `/matchday`, `/locker-room` and `/onboarding` to `/login`. Don't redirect `/api/*` (those routes return 401 themselves).
- `src/app/(app)/layout.tsx`: server component. Calls `requireProfile`-style logic and redirects to `/onboarding` if there's no profile. Renders a nav (Profile, Training, Milestones, Matchday, Locker Room), the coin balance and a Logout button that POSTs to `/api/auth/logout` (T1 builds that route).
- `src/app/page.tsx`: a simple landing page with Log in and Register links. Logged-in users go to `/profile`.
- Empty placeholder `page.tsx` files for `/login`, `/register`, `/onboarding`, `/profile`, `/training`, `/milestones`, `/matchday` and `/locker-room`, each saying "TODO (Tn)".

### 8. Deployment
- Link the Vercel project and set the env vars for Preview and Production (`DATABASE_URL` = **pooler port 6543**).
- Apply migrations and run the seed against the cloud DB.
- Add to the README: local setup steps, how to apply migrations to the cloud DB and the production URL.

## Acceptance criteria
- [ ] `npm run dev` runs. `/` renders. Visiting `/profile` while logged out redirects to `/login`.
- [ ] `npm run db:reset` (local) or `db:migrate` plus `db:seed` (cloud) creates all 11 tables. `stat_categories` has 6 rows and `attributes` has 40. Running the seed twice changes nothing.
- [ ] `npm run db:seed:dev` creates `dev1` and `dev2` with complete profiles. Running it twice changes nothing.
- [ ] RLS is enabled on every public table (check in the Supabase dashboard).
- [ ] Both Storage buckets exist with the right public or private setting.
- [ ] Every stub and helper above exists with **exactly** these exported signatures and compiles.
- [ ] Unit tests for `dates.ts` pass.
- [ ] The app is deployed to Vercel and the production URL loads.
- [ ] `npm run lint && npm run typecheck && npm test && npm run build` pass.

## Out of scope
Real auth pages (T1), the real rating, boost or card logic (T2, T6, T3), drill and cosmetic content (T4, T7).
