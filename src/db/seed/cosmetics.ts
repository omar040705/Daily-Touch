// Cosmetic catalog. Owned by T7 (see docs/decisions.md#cosmetics).
// assetPath is the object path inside the public `cosmetics` bucket; the SVG source for
// `frames/<slug>.svg` lives at `assets/cosmetics/<slug>.svg` and is uploaded with
// `npm run cosmetics:upload`. The seed upserts by name. To add a frame: add an entry here and
// its SVG, then run `npm run db:seed` and `npm run cosmetics:upload`. The card design for each
// slug lives in src/components/player-card/variants.ts.

export const COSMETICS: { name: string; priceCoins: number; assetPath: string }[] = [
  { name: 'Silver', priceCoins: 40, assetPath: 'frames/silver.svg' },
  { name: 'Gold', priceCoins: 80, assetPath: 'frames/gold.svg' },
  { name: 'Breakthrough', priceCoins: 100, assetPath: 'frames/breakthrough.svg' },
  { name: '7-Day Streak', priceCoins: 110, assetPath: 'frames/streak.svg' },
  { name: 'Neon', priceCoins: 120, assetPath: 'frames/neon.svg' },
  { name: 'Future Star', priceCoins: 130, assetPath: 'frames/future-star.svg' },
  { name: 'Matchday MVP', priceCoins: 140, assetPath: 'frames/matchday-mvp.svg' },
  { name: 'Flashback', priceCoins: 150, assetPath: 'frames/flashback.svg' },
  { name: 'Inform Black', priceCoins: 160, assetPath: 'frames/inform-black.svg' },
  { name: "Sunday '94", priceCoins: 170, assetPath: 'frames/sunday-94.svg' },
  { name: 'Night Session', priceCoins: 180, assetPath: 'frames/night-session.svg' },
  { name: 'Winter', priceCoins: 190, assetPath: 'frames/winter.svg' },
  { name: 'Floodlights', priceCoins: 200, assetPath: 'frames/floodlights.svg' },
  { name: 'Milestone', priceCoins: 220, assetPath: 'frames/milestone.svg' },
  { name: 'Hero', priceCoins: 240, assetPath: 'frames/hero.svg' },
  { name: "Month's Best", priceCoins: 260, assetPath: 'frames/months-best.svg' },
  { name: 'Road to 99', priceCoins: 300, assetPath: 'frames/road-to-99.svg' },
  { name: 'Icon', priceCoins: 340, assetPath: 'frames/icon.svg' },
  { name: 'Prism', priceCoins: 370, assetPath: 'frames/prism.svg' },
];
