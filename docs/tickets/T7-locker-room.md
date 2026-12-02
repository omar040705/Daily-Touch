# T7: Locker Room (cosmetics)

**Depends on:** T0 (hard). T1 for browser login. Contract: `<PlayerCard>` (a placeholder until T3 merges; only the props matter). Test purchases as `dev1` (1000 coins) and "insufficient coins" as `dev2` (0 coins). **After T3 merges:** re-check that the preview and the equipped frame look right. · **Size:** M · **Suggested owner:** Person A (who also owns T3)

## Goal
A cosmetics store: browse card frames, buy them with coins, equip or unequip them, and preview each one on the user's own card.

## Read first
[decisions.md: Cosmetics, Coins, Storage](../decisions.md#cosmetics), [api.md: Locker Room](../api.md#locker-room-t7), [schema.md](../schema.md)

## Owns
`src/db/seed/cosmetics.ts` (contents), the cosmetic asset files (e.g. `assets/cosmetics/*.svg`) and the upload script, `src/app/(app)/locker-room/**`, `src/app/api/cosmetics/**`, `src/app/api/profile/equip/**`, `src/lib/cosmetics/**`

## Must not touch
`src/components/player-card/*` (T3), `src/app/api/profile/route.ts` (T3), `src/lib/coins.ts`.

## Tasks

### Content
- Design 6 card-frame SVGs (Silver, Gold, Inform Black, Hero, Icon, Neon), sized to match the card's aspect ratio. Keep them simple and original: gradients and borders, no copied game artwork.
- Fill `COSMETICS` in `src/db/seed/cosmetics.ts` with the prices from decisions.md and `assetPath: 'frames/<slug>.svg'`.
- Add `scripts/upload-cosmetics.ts` (and an npm script `cosmetics:upload`) that uploads the SVGs to the `cosmetics` bucket with the admin client (`upsert: true`, `contentType: 'image/svg+xml'`).

### API (`src/lib/cosmetics/{queries,service,schemas}.ts`)
- `GET /api/cosmetics`: catalog left-joined to `user_cosmetics` for `owned`, plus coins and the equipped id. `assetUrl` from `cosmeticPublicUrl`.
- `POST /api/cosmetics/purchase`, in one transaction:
  1. Cosmetic exists (otherwise 404)
  2. Insert into `user_cosmetics` with `on conflict do nothing returning`. No row → `409 already_owned`
  3. `adjustCoins(tx, userId, -priceCoins)`, which throws `409 insufficient_coins` and rolls back the insert
  4. Return `{ cosmeticId, coins }`
- `PATCH /api/profile/equip`: `{ cosmeticId: uuid | null }`. `null` → unequip. Otherwise, the cosmetic must exist (404) and be owned (`403 forbidden`). Update `profiles.equipped_cosmetic_id`.

### UI
- `/locker-room`: the coin balance and a large preview `<PlayerCard>` that shows the currently selected frame (clicking any item previews it without buying). A grid of items with the price and a state button: **Buy** (disabled with "Need n more coins" when unaffordable), **Equip**, or **Equipped** (click to unequip). Ask for confirmation before buying. Refresh after each action.
- Build the preview's `PlayerCardProps` from a query in `src/lib/cosmetics/queries.ts` (read the profile and category ratings yourself; don't import T3's lib).

## Acceptance criteria
- [ ] 6 cosmetics are seeded and their SVGs load from public URLs.
- [ ] Buying with enough coins deducts the price and marks the item owned. Buying it again → 409 `already_owned`.
- [ ] Buying without enough coins → 409 `insufficient_coins`, and no ownership row is created.
- [ ] Equipping an owned item puts its frame on the card in `/profile` too. Equipping something not owned → 403. `null` unequips.
- [ ] Definition of done passes.

## Out of scope
Non-frame cosmetics (badges, backgrounds), selling or refunds, real-money purchases.
