# T3: Profile and player card (Player Evolution)

**Depends on:** T0 (hard). T1 for browser login. Contract: `xpToNext` from `lib/ratings` (stub until T2). Data: test as `dev1`/`dev2` from `npm run db:seed:dev` until T2 merges. Equipped frames need T7's seeded cosmetics; until then, test `frameUrl` with any SVG URL. · **Depended on by:** T7 renders `<PlayerCard>`, so **keep `PlayerCardProps` unchanged**. · **Size:** M · **Suggested owner:** Person A

## Goal
The player's home page: a FIFA-style card with overall, position, the six category ratings, a photo and the equipped frame, plus a detailed attribute view with XP progress and photo upload.

## Read first
[api.md: Profile & stats](../api.md#profile--stats-t3), [decisions.md: Ratings and Storage](../decisions.md#storage), [schema.md](../schema.md)

## Owns
`src/app/(app)/profile/**`, `src/app/api/profile/route.ts`, `src/app/api/profile/photo/**`, `src/app/api/stats/**`, `src/lib/profile/**`, the code **inside** `src/components/player-card/**` (keep `PlayerCardProps` the same)

## Must not touch
`src/app/api/profile/onboarding` (T2) and `src/app/api/profile/equip` (T7). Don't change `PlayerCardProps`; T7 uses it.

## Tasks
- `src/lib/profile/queries.ts`:
  - `getProfileDto(userId)` → `{ profile: ProfileDto, categories: CategoryRating[] }` (joins the equipped cosmetic; `photoUrl` from `signedAvatarUrl`; `assetUrl` from `cosmeticPublicUrl`)
  - `getAttributeStats(userId)` → the shape in api.md, using `xpToNext` from `@/lib/ratings`
- `GET /api/profile` and `GET /api/stats/attributes`: thin handlers.
- `PUT /api/profile/photo`:
  - Read `formData()`. Check the `photo` field exists, its MIME type is jpeg, png or webp, and its size is ≤ `AVATAR_MAX_BYTES`. Anything else → `400`.
  - Upload with the **admin** client to `avatars/{userId}/avatar.{ext}` with `upsert: true`. If the extension changed, delete the old object.
  - Update `profiles.photo_path` and return `{ photoUrl }`.
- `<PlayerCard>`: the real design. Overall and position in the top corner, the photo (or a silhouette placeholder), the username, and the six stats in a 2×3 grid with the short labels from `CATEGORIES[].label` (PHY, MEN, SHO, DEF, TEC, GK). When `frameUrl` is set, draw the frame SVG behind or around the card. Support the `sm`, `md` and `lg` sizes. Colour tiers by overall: < 65 bronze, 65–74 silver, ≥ 75 gold (only when no frame is equipped).
- `/profile` page (server component): the card (`lg`), coin balance, a "Change photo" uploader (client component, refreshes on success) and a link or section for attribute details.
- Attribute detail section: categories as groups; each attribute shows its rating and a progress bar for `xp / xpToNext`.

## Acceptance criteria
- [ ] `/profile` shows the real card with this user's data. Another user's data is never shown.
- [ ] Uploading a photo of 2 MB or less updates the card. A 3 MB file or a `.gif` is rejected with a clear message.
- [ ] The attribute view lists all 40 attributes under the right categories, with correct progress bars.
- [ ] `<PlayerCard>` renders with and without a photo and with and without a `frameUrl`.
- [ ] Definition of done passes.

## Out of scope
Equipping cosmetics (T7), changing username or position.
