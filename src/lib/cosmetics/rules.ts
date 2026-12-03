// Pure store rules (no DB), unit-tested in rules.test.ts.

export type ItemState =
  { kind: 'equipped' } | { kind: 'equip' } | { kind: 'buy'; affordable: boolean; shortBy: number };

/** Which button a store item shows: Equipped, Equip, or Buy (disabled when short of coins). */
export function itemState(item: {
  owned: boolean;
  equipped: boolean;
  priceCoins: number;
  coins: number;
}): ItemState {
  if (item.equipped) return { kind: 'equipped' };
  if (item.owned) return { kind: 'equip' };
  const shortBy = Math.max(0, item.priceCoins - item.coins);
  return { kind: 'buy', affordable: shortBy === 0, shortBy };
}

/** `frames/gold.svg` → `gold`. */
export function assetSlug(assetPath: string): string {
  return assetPath.replace(/^.*\//, '').replace(/\.svg$/, '');
}
