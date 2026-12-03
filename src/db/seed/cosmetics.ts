// Cosmetic catalog. Owned by T7 (see docs/decisions.md#cosmetics).
// assetPath is the object path inside the public `cosmetics` bucket; the SVG source for
// `frames/<slug>.svg` lives at `assets/cosmetics/<slug>.svg` and is uploaded with
// `npm run cosmetics:upload`. The seed upserts by name. To add a frame: add an entry here and
// its SVG, then run `npm run db:seed` and `npm run cosmetics:upload`.

export const COSMETICS: { name: string; priceCoins: number; assetPath: string }[] = [
  { name: 'Silver', priceCoins: 100, assetPath: 'frames/silver.svg' },
  { name: 'Gold', priceCoins: 250, assetPath: 'frames/gold.svg' },
  { name: 'Neon', priceCoins: 400, assetPath: 'frames/neon.svg' },
  { name: 'Inform Black', priceCoins: 500, assetPath: 'frames/inform-black.svg' },
  { name: 'Hero', priceCoins: 750, assetPath: 'frames/hero.svg' },
  { name: 'Icon', priceCoins: 1500, assetPath: 'frames/icon.svg' },
];
