// Rating engine. The exported signatures are a contract (docs/tickets/T0-scaffolding.md#6).
// T2 replaces the STUB bodies with the real rules from docs/decisions.md#ratings.
import { and, eq, sql } from 'drizzle-orm';
import type { DbOrTx } from '@/db';
import { profiles, userAttributes, userCategoryRatings } from '@/db/schema';
import { ATTRIBUTES, CATEGORIES, type Position } from '@/lib/constants';
import type { ApplyXpResult, OnboardingInput } from './types';

export type { ApplyXpResult, Experience, Frequency, Level, OnboardingInput } from './types';

const STUB_RATING = 50;

function categoryIdOf(attributeId: number): number {
  const attr = ATTRIBUTES.find((a) => a.id === attributeId);
  if (!attr) throw new Error(`Unknown attribute id ${attributeId}`);
  return attr.categoryId;
}

/** XP needed to go from `rating` to `rating + 1`. STUB (T2): flat 30. */
export function xpToNext(rating: number): number {
  void rating;
  return 30;
}

/** Starting rating for each of the 40 attributes. STUB (T2): every attribute 50. */
export function computeStartingRatings(
  input: OnboardingInput,
): { attributeId: number; rating: number }[] {
  void input;
  return ATTRIBUTES.map((a) => ({ attributeId: a.id, rating: STUB_RATING }));
}

/** Category ratings from attribute ratings. STUB (T2): every category 50. */
export function computeCategoryRatings(
  attrs: { attributeId: number; rating: number }[],
): { categoryId: number; rating: number }[] {
  void attrs;
  return CATEGORIES.map((c) => ({ categoryId: c.id, rating: STUB_RATING }));
}

/** Position-weighted overall. STUB (T2): always 50. */
export function computeOverall(
  position: Position,
  categories: { categoryId: number; rating: number }[],
): number {
  void position;
  void categories;
  return STUB_RATING;
}

/**
 * Adds XP to one attribute, levels it up and recalculates its category and the overall.
 * STUB (T2): only adds `amount` to `xp` and returns the current stored values.
 */
export async function applyXp(
  tx: DbOrTx,
  userId: string,
  attributeId: number,
  amount: number,
): Promise<ApplyXpResult> {
  const [attr] = await tx
    .update(userAttributes)
    .set({ xp: sql`${userAttributes.xp} + ${amount}` })
    .where(and(eq(userAttributes.userId, userId), eq(userAttributes.attributeId, attributeId)))
    .returning();
  if (!attr) throw new Error(`No user_attributes row for ${userId}/${attributeId}`);

  const categoryId = categoryIdOf(attributeId);
  const [cat] = await tx
    .select({ rating: userCategoryRatings.rating })
    .from(userCategoryRatings)
    .where(
      and(eq(userCategoryRatings.userId, userId), eq(userCategoryRatings.categoryId, categoryId)),
    );
  const { overall } = await recalcUserRatings(tx, userId);

  return {
    attributeId,
    oldRating: attr.rating,
    newRating: attr.rating,
    xp: attr.xp,
    xpToNext: xpToNext(attr.rating),
    categoryId,
    categoryRating: cat?.rating ?? attr.rating,
    overall,
  };
}

/** Rewrites the user's category ratings and overall. STUB (T2): returns the stored overall. */
export async function recalcUserRatings(tx: DbOrTx, userId: string): Promise<{ overall: number }> {
  const [profile] = await tx
    .select({ overall: profiles.overall })
    .from(profiles)
    .where(eq(profiles.id, userId));
  if (!profile) throw new Error(`No profile for ${userId}`);
  return { overall: profile.overall };
}
