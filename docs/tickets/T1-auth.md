# T1: Authentication

**Depends on:** T0 (hard) · **Unblocks:** browser testing for T2–T7, since nobody can log in without it. **Do it immediately after T0 and merge it quickly.** · **Size:** S · **Suggested owner:** Person A

## Goal
Users can register, log in and log out with email and password through Supabase Auth.

## Read first
[api.md: Auth](../api.md#auth--onboarding), [decisions.md: Auth](../decisions.md#auth), [conventions.md](../conventions.md)

## Owns
`src/app/(auth)/**`, `src/app/api/auth/**`, `src/lib/auth/**`

## Must not touch
Middleware, the `(app)` layout and `src/lib/supabase/*` (T0). If the redirects need to change, report it.

## Tasks
- `POST /api/auth/register`: Zod `{ email, password(min 8) }`. Call `supabase.auth.signUp` with the **server** client (from `src/lib/supabase/server.ts`) so the session cookie is set. Map "already registered" to `409 conflict`. Respond `201 { userId }`.
- `POST /api/auth/login`: `signInWithPassword`. Bad credentials → `401 unauthorized` with a generic message. Respond `200 { userId, hasProfile }` (check whether a `profiles` row exists).
- `POST /api/auth/logout`: `requireUser()`, then `signOut()`, then `204`.
- `/register` page: email, password and confirm-password fields; client-side checks; shows API errors; on success goes to `/onboarding`.
- `/login` page: on success goes to `/profile` if `hasProfile`, otherwise `/onboarding`. Link to `/register` and back.
- Logged-in users who visit `/login` or `/register` are redirected to `/profile`.
- Wrap every route in `withApi`.

## Acceptance criteria
- [ ] Register → logged in straight away (no email confirmation) → lands on `/onboarding`.
- [ ] Registering the same email again shows a "user already exists" message (409).
- [ ] A wrong password shows a generic error (401).
- [ ] Logout clears the session. Afterwards `/profile` redirects to `/login`, and `GET /api/profile` returns 401.
- [ ] Every route returns the standard error format.
- [ ] Definition of done from [conventions.md](../conventions.md#commands-defined-in-t0) passes.

## Out of scope
OAuth providers, password reset, email verification.
