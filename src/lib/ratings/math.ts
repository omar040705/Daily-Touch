// Pure rating math (no DB). Rules: docs/decisions.md#ratings and #onboarding--starting-ratings.
// index.ts re-exports these under the contract signatures.
import { ATTRIBUTES, CATEGORIES, type Position } from '@/lib/constants';
import type { Experience, Frequency, Level, OnboardingInput } from './types';
import { POSITION_WEIGHTS } from './weights';

export const MIN_RATING = 1;
export const MAX_RATING = 99;

export const EXPERIENCE_BONUS: Record<Experience, number> = {
  lt1: 0,
  '1to3': 4,
  '3to5': 8,
  '5plus': 12,
};
export const FREQUENCY_BONUS: Record<Frequency, number> = { '0to1': 0, '2to3': 3, '4plus': 6 };
export const LEVEL_BONUS: Record<Level, number> = {
  recreational: 0,
  school: 5,
  club: 10,
  academy: 15,
};

const BASE_RATING = 40;
const START_MIN = 30;
const START_MAX = 80;
/** Every goalkeeping attribute of an outfield player starts here, whatever the inputs. */
const OUTFIELD_GK_START = 30;
const POSITION_ADJUSTMENT = 5;
/** A category whose weight is at least this gets +5 at the start. */
const KEY_CATEGORY_WEIGHT = 0.25;

const GOALKEEPING_ID = CATEGORIES.find((c) => c.slug === 'goalkeeping')!.id;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** XP needed to go from `rating` to `rating + 1`. 0 at 99 (nothing left to earn). */
export function xpToNext(rating: number): number {
  if (rating >= MAX_RATING) return 0;
  return 30 + 3 * Math.max(0, rating - 40);
}

/**
 * Adds `amount` XP to an attribute and levels it up as many times as the XP allows.
 * `xp` is the XP already collected toward the next point. At 99 the XP is thrown away.
 */
export function levelUp(
  rating: number,
  xp: number,
  amount: number,
): { rating: number; xp: number } {
  let r = rating;
  let x = xp + amount;
  while (r < MAX_RATING && x >= xpToNext(r)) {
    x -= xpToNext(r);
    r++;
  }
  if (r >= MAX_RATING) x = 0;
  return { rating: r, xp: x };
}

/** Starting rating for each of the 40 attributes, ordered by attribute id. */
export function computeStartingRatings(
  input: OnboardingInput,
): { attributeId: number; rating: number }[] {
  const base =
    BASE_RATING +
    EXPERIENCE_BONUS[input.experience] +
    FREQUENCY_BONUS[input.frequency] +
    LEVEL_BONUS[input.level];
  const weights = POSITION_WEIGHTS[input.position];

  const byCategory = new Map<number, number>();
  for (const c of CATEGORIES) {
    if (c.id === GOALKEEPING_ID && input.position !== 'goalkeeper') {
      byCategory.set(c.id, OUTFIELD_GK_START);
      continue;
    }
    const w = weights[c.slug];
    const adjustment =
      w >= KEY_CATEGORY_WEIGHT ? POSITION_ADJUSTMENT : w === 0 ? -POSITION_ADJUSTMENT : 0;
    byCategory.set(c.id, clamp(base + adjustment, START_MIN, START_MAX));
  }

  return ATTRIBUTES.map((a) => ({ attributeId: a.id, rating: byCategory.get(a.categoryId)! }));
}

/**
 * Category rating = round(mean of its attribute ratings). Returns one entry for each category
 * that has at least one attribute in `attrs`, ordered by category id. Unknown ids throw.
 */
export function computeCategoryRatings(
  attrs: { attributeId: number; rating: number }[],
): { categoryId: number; rating: number }[] {
  const sums = new Map<number, { total: number; count: number }>();
  for (const { attributeId, rating } of attrs) {
    const attr = ATTRIBUTES.find((a) => a.id === attributeId);
    if (!attr) throw new Error(`Unknown attribute id ${attributeId}`);
    const s = sums.get(attr.categoryId) ?? { total: 0, count: 0 };
    s.total += rating;
    s.count += 1;
    sums.set(attr.categoryId, s);
  }
  return CATEGORIES.filter((c) => sums.has(c.id)).map((c) => {
    const { total, count } = sums.get(c.id)!;
    return { categoryId: c.id, rating: Math.round(total / count) };
  });
}

/**
 * Overall = round(Σ weight[position][category] × categoryRating), clamped to 1–99.
 * A category with a non-zero weight must be present.
 */
export function computeOverall(
  position: Position,
  categories: { categoryId: number; rating: number }[],
): number {
  const weights = POSITION_WEIGHTS[position];
  let sum = 0;
  for (const c of CATEGORIES) {
    const w = weights[c.slug];
    if (w === 0) continue;
    const entry = categories.find((x) => x.categoryId === c.id);
    if (!entry) throw new Error(`Missing ${c.slug} rating for overall`);
    sum += w * entry.rating;
  }
  // Weights like .35 aren't exact in binary, so 49.5 can come out as 49.4999…; trim the noise
  // before rounding.
  const rounded = Math.round(Math.round(sum * 1e6) / 1e6);
  return clamp(rounded, MIN_RATING, MAX_RATING);
}
