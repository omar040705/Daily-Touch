// Pure rating math (no DB). Rules: docs/decisions.md#ratings and #onboarding--starting-ratings.
// index.ts re-exports these under the contract signatures.
import { ATTRIBUTES, CATEGORIES, type Position } from '@/lib/constants';
import {
  CONFIDENCE_LEVELS,
  NEUTRAL_CONFIDENCE,
  QUESTIONS,
  STARTING_STARS,
  appliesTo,
  type Confidence,
} from './questionnaire';
import type { Experience, Frequency, Level, OnboardingInput } from './types';
import { POSITION_MODIFIERS, POSITION_WEIGHTS } from './weights';

export const MIN_RATING = 1;
export const MAX_RATING = 99;

export const EXPERIENCE_BONUS: Record<Experience, number> = {
  lt1: 0,
  '1to3': 3,
  '3to5': 6,
  '5plus': 9,
};
export const FREQUENCY_BONUS: Record<Frequency, number> = { '0to1': 0, '2to3': 2, '4plus': 4 };
export const LEVEL_BONUS: Record<Level, number> = {
  recreational: 0,
  school: 4,
  club: 8,
  academy: 12,
};

const BASE_RATING = 35;
export const START_MIN = 30;
/** No attribute starts above this. */
export const START_MAX = 85;
/** No starting overall is above this; the attributes are lowered evenly until it fits. */
export const START_OVERALL_MAX = 80;
/** Every goalkeeping attribute of an outfield player starts here, whatever the inputs. */
const OUTFIELD_GK_START = 30;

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

const CONFIDENCE_BONUS = Object.fromEntries(
  CONFIDENCE_LEVELS.map((l) => [l.value, l.bonus]),
) as Record<Confidence, number>;

/** The question that covers each attribute slug. */
const QUESTION_BY_ATTRIBUTE = new Map<string, (typeof QUESTIONS)[number]>(
  QUESTIONS.flatMap((q) => q.attributes.map((slug) => [slug, q] as const)),
);

/**
 * Starting rating for each of the 40 attributes, ordered by attribute id.
 *
 * `base = 35 + experience + frequency + level` (35–60). Each attribute then gets its question's
 * confidence bonus (−6 to +22) and the position's modifier for its category, clamped to 30–85.
 * An outfield player's goalkeeping attributes start at 30. If the overall would come out above 80,
 * every attribute that counts toward it is lowered by one point at a time until it doesn't.
 */
export function computeStartingRatings(
  input: OnboardingInput,
): { attributeId: number; rating: number }[] {
  const { position } = input;
  const base =
    BASE_RATING +
    EXPERIENCE_BONUS[input.experience] +
    FREQUENCY_BONUS[input.frequency] +
    LEVEL_BONUS[input.level];
  const modifiers = POSITION_MODIFIERS[position];
  const categorySlug = new Map<number, (typeof CATEGORIES)[number]['slug']>(
    CATEGORIES.map((c) => [c.id, c.slug]),
  );

  const ratings = ATTRIBUTES.map((a) => {
    if (a.categoryId === GOALKEEPING_ID && position !== 'goalkeeper') {
      return { attributeId: a.id, rating: OUTFIELD_GK_START };
    }
    const question = QUESTION_BY_ATTRIBUTE.get(a.slug);
    const asked = question && appliesTo(question, position);
    const confidence = (asked && input.answers[question.id]) || NEUTRAL_CONFIDENCE;
    const rating = base + CONFIDENCE_BONUS[confidence] + modifiers[categorySlug.get(a.categoryId)!];
    return { attributeId: a.id, rating: clamp(rating, START_MIN, START_MAX) };
  });

  // Keep the starting overall at or below the cap by lowering the attributes that count.
  const weights = POSITION_WEIGHTS[position];
  const counts = (attributeId: number) => {
    const categoryId = ATTRIBUTES.find((a) => a.id === attributeId)!.categoryId;
    return weights[categorySlug.get(categoryId)!] > 0;
  };
  while (computeOverall(position, computeCategoryRatings(ratings)) > START_OVERALL_MAX) {
    let lowered = false;
    for (const r of ratings) {
      if (counts(r.attributeId) && r.rating > START_MIN) {
        r.rating--;
        lowered = true;
      }
    }
    if (!lowered) break;
  }
  return ratings;
}

/** Starting skill moves and weak foot (1–4 stars; 5 has to be earned). */
export function computeStartingStars(input: Pick<OnboardingInput, 'skillMoves' | 'weakFoot'>): {
  skillMoves: number;
  weakFoot: number;
} {
  return {
    skillMoves: STARTING_STARS[input.skillMoves],
    weakFoot: STARTING_STARS[input.weakFoot],
  };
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
