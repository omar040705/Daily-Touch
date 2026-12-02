# Daily Touch

A football improvement tracker: players get a FIFA-style stat card, complete drills to raise their attributes, set milestones, log matches for training boosts and buy card cosmetics with the coins they earn.

Stack: Next.js (App Router) + React + TypeScript, Drizzle ORM, Supabase (Postgres, Auth, Storage), deployed on Vercel.

## Read before working
- [docs/README.md](docs/README.md): index of all project docs
- [docs/spec.md](docs/spec.md): what the product is and why
- [docs/schema.md](docs/schema.md): the database schema (source of truth for `src/db/schema.ts`)
- [docs/decisions.md](docs/decisions.md): game rules: ratings, XP, boosts, coins, milestones
- [docs/api.md](docs/api.md): every API route with request and response shapes
- [docs/conventions.md](docs/conventions.md): folder layout, code conventions, commands, env vars
- [docs/parallel-work.md](docs/parallel-work.md): two people work at once. Covers dependencies, merge order, shared-file rules and the dev test users.
- [docs/tickets/](docs/tickets/): one file per unit of work. If you were given a ticket, follow it.

## Rules for agents
- Before starting a ticket: pull `main`, check that its **hard** dependencies are merged, and follow the checklist in [docs/parallel-work.md](docs/parallel-work.md#checklist-for-starting-a-ticket-for-you-or-your-agent). If a **contract** dependency is still a stub, build against its signature; don't edit the stub.
- Another person's agent is working on other tickets at the same time. Never run `db:generate` or `db:migrate` unless your ticket says so. Never change a shared contract without telling the user first.
- In your PR description, list any acceptance checks you couldn't do yet because another ticket hasn't merged ("once T2 lands").
- Only edit files your ticket says it **owns**. If you need a change to a shared contract (schema, `src/lib/api/*`, `src/lib/coins.ts`, `src/lib/constants.ts`, the exported signatures in `src/lib/ratings` or `src/lib/boosts`), stop and report it; don't make the change yourself.
- Never trust a user id from the client. Always use the session user from `requireUser()` or `requireProfile()`.
- Any write that touches more than one table, or touches coins, runs in a single `db.transaction`.
- Before you say a ticket is done, run: `npm run lint && npm run typecheck && npm test && npm run build`.
- If code and docs disagree, the docs win, unless the docs are clearly wrong. In that case, say so.
