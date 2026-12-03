// Rating engine. The exported signatures are a contract (docs/tickets/T0-scaffolding.md#6).
// Rules: docs/decisions.md#ratings. The pure math lives in ./math (unit-tested without a DB).
import { and, eq, inArray, sql } from 'drizzle-orm';
import type { DbOrTx } from '@/db';
import { profiles, userAttributes, userCategoryRatings } from '@/db/schema';
import { ApiError } from '@/lib/api/errors';
import { ATTRIBUTES } from '@/lib/constants';
import { computeCategoryRatings, computeOverall, levelUp, xpToNext } from './math';
import type { ApplyXpResult } from './types';

export type { ApplyXpResult, Experience, Frequency, Level, OnboardingInput } from './types';
export {
  computeCategoryRatings,
  computeOverall,
  computeStartingRatings,
  computeStartingStars,
  xpToNext,
} from './math';

/** Locks the user's profile row and returns its position. Throws 404 if there's no profile. */
async function lockProfile(tx: DbOrTx, userId: string) {
  const [profile] = await tx
    .select({ position: profiles.position })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .for('update');
  if (!profile) throw new ApiError(404, 'not_found', 'Profile not found');
  return profile;
}

/** Upserts category ratings for one user. */
async function upsertCategoryRatings(
  tx: DbOrTx,
  userId: string,
  categories: { categoryId: number; rating: number }[],
) {
  if (categories.length === 0) return;
  await tx
    .insert(userCategoryRatings)
    .values(categories.map((c) => ({ userId, categoryId: c.categoryId, rating: c.rating })))
    .onConflictDoUpdate({
      target: [userCategoryRatings.userId, userCategoryRatings.categoryId],
      set: { rating: sql`excluded.rating` },
    });
}

/**
 * Adds XP to one attribute, levels it up and recalculates its category and the overall.
 * Call it inside a transaction. Throws 404 if the user has no such attribute row.
 */
export async function applyXp(
  tx: DbOrTx,
  userId: string,
  attributeId: number,
  amount: number,
): Promise<ApplyXpResult> {
  if (!Number.isInteger(amount) || amount < 0) {
    throw new Error(`applyXp: amount must be a non-negative integer, got ${amount}`);
  }

  // Lock the profile first: it serialises every rating change for this user, so two drills
  // finishing at once can't each recalculate the category/overall from stale attribute values.
  const { position } = await lockProfile(tx, userId);

  const [row] = await tx
    .select({ rating: userAttributes.rating, xp: userAttributes.xp })
    .from(userAttributes)
    .where(and(eq(userAttributes.userId, userId), eq(userAttributes.attributeId, attributeId)))
    .for('update');
  if (!row) throw new ApiError(404, 'not_found', 'Attribute not found');

  const next = levelUp(row.rating, row.xp, amount);
  await tx
    .update(userAttributes)
    .set({ rating: next.rating, xp: next.xp })
    .where(and(eq(userAttributes.userId, userId), eq(userAttributes.attributeId, attributeId)));

  // Recalculate this attribute's category from all its attributes.
  const categoryId = ATTRIBUTES.find((a) => a.id === attributeId)!.categoryId;
  const categoryAttributeIds = ATTRIBUTES.filter((a) => a.categoryId === categoryId).map(
    (a) => a.id,
  );
  const siblings = await tx
    .select({ attributeId: userAttributes.attributeId, rating: userAttributes.rating })
    .from(userAttributes)
    .where(
      and(
        eq(userAttributes.userId, userId),
        inArray(userAttributes.attributeId, categoryAttributeIds),
      ),
    );
  const [category] = computeCategoryRatings(siblings);
  await upsertCategoryRatings(tx, userId, [category]);

  // Recalculate the overall from every category rating.
  const categories = await tx
    .select({ categoryId: userCategoryRatings.categoryId, rating: userCategoryRatings.rating })
    .from(userCategoryRatings)
    .where(eq(userCategoryRatings.userId, userId));
  const overall = computeOverall(position, categories);
  await tx.update(profiles).set({ overall }).where(eq(profiles.id, userId));

  return {
    attributeId,
    oldRating: row.rating,
    newRating: next.rating,
    xp: next.xp,
    xpToNext: xpToNext(next.rating),
    categoryId,
    categoryRating: category.rating,
    overall,
  };
}

/** Rewrites the user's six category ratings and overall from their attribute ratings. */
export async function recalcUserRatings(tx: DbOrTx, userId: string): Promise<{ overall: number }> {
  const { position } = await lockProfile(tx, userId);
  const attrs = await tx
    .select({ attributeId: userAttributes.attributeId, rating: userAttributes.rating })
    .from(userAttributes)
    .where(eq(userAttributes.userId, userId));
  const categories = computeCategoryRatings(attrs);
  await upsertCategoryRatings(tx, userId, categories);
  const overall = computeOverall(position, categories);
  await tx.update(profiles).set({ overall }).where(eq(profiles.id, userId));
  return { overall };
}
