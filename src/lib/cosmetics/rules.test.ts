import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { COSMETICS } from '@/db/seed/cosmetics';
import { assetSlug, itemState } from './rules';
import { equipSchema, purchaseSchema } from './schemas';

const UUID = '3f1c2a9e-8b7d-4c6e-9a5b-1d2e3f4a5b6c';

describe('itemState', () => {
  const base = { owned: false, equipped: false, priceCoins: 250, coins: 1000 };

  it('offers Buy when not owned and affordable', () => {
    expect(itemState(base)).toEqual({ kind: 'buy', affordable: true, shortBy: 0 });
  });

  it('counts exactly enough coins as affordable', () => {
    expect(itemState({ ...base, coins: 250 })).toEqual({
      kind: 'buy',
      affordable: true,
      shortBy: 0,
    });
  });

  it('says how many more coins are needed', () => {
    expect(itemState({ ...base, coins: 90 })).toEqual({
      kind: 'buy',
      affordable: false,
      shortBy: 160,
    });
  });

  it('offers Equip when owned, and Equipped when it is on the card', () => {
    expect(itemState({ ...base, owned: true, coins: 0 })).toEqual({ kind: 'equip' });
    expect(itemState({ ...base, owned: true, equipped: true })).toEqual({ kind: 'equipped' });
  });
});

describe('schemas', () => {
  it('purchase needs a uuid', () => {
    expect(purchaseSchema.safeParse({ cosmeticId: UUID }).success).toBe(true);
    expect(purchaseSchema.safeParse({ cosmeticId: 'gold' }).success).toBe(false);
    expect(purchaseSchema.safeParse({}).success).toBe(false);
  });

  it('equip takes a uuid or null, and the key is required', () => {
    expect(equipSchema.safeParse({ cosmeticId: UUID }).success).toBe(true);
    expect(equipSchema.safeParse({ cosmeticId: null }).success).toBe(true);
    expect(equipSchema.safeParse({}).success).toBe(false);
    expect(equipSchema.safeParse({ cosmeticId: 'x' }).success).toBe(false);
  });
});

describe('cosmetic catalog (src/db/seed/cosmetics.ts)', () => {
  it('has the nineteen frames at the prices in decisions.md', () => {
    expect(Object.fromEntries(COSMETICS.map((c) => [c.name, c.priceCoins]))).toEqual({
      Silver: 40,
      Gold: 80,
      Breakthrough: 100,
      '7-Day Streak': 110,
      Neon: 120,
      'Future Star': 130,
      'Matchday MVP': 140,
      Flashback: 150,
      'Inform Black': 160,
      "Sunday '94": 170,
      'Night Session': 180,
      Winter: 190,
      Floodlights: 200,
      Milestone: 220,
      Hero: 240,
      "Month's Best": 260,
      'Road to 99': 300,
      Icon: 340,
      Prism: 370,
    });
    expect(COSMETICS.reduce((sum, c) => sum + c.priceCoins, 0)).toBe(3500);
  });

  it('uses frames/<slug>.svg paths with a matching file in assets/cosmetics', () => {
    for (const c of COSMETICS) {
      expect(c.assetPath, c.name).toMatch(/^frames\/[a-z0-9-]+\.svg$/);
      const file = path.join(process.cwd(), 'assets', 'cosmetics', `${assetSlug(c.assetPath)}.svg`);
      expect(existsSync(file), file).toBe(true);
      const svg = readFileSync(file, 'utf8');
      expect(svg, c.name).toContain('viewBox="0 0 320 460"'); // the card's 16:23 ratio
    }
  });

  it('has unique names and asset paths', () => {
    expect(new Set(COSMETICS.map((c) => c.name)).size).toBe(COSMETICS.length);
    expect(new Set(COSMETICS.map((c) => c.assetPath)).size).toBe(COSMETICS.length);
  });

  it('derives the slug from the asset path', () => {
    expect(assetSlug('frames/inform-black.svg')).toBe('inform-black');
  });
});
