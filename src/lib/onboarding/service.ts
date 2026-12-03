import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { profiles, userAttributes, userCategoryRatings } from '@/db/schema';
import { ApiError } from '@/lib/api/errors';
import { STARTING_COINS } from '@/lib/constants';
import {
  computeCategoryRatings,
  computeOverall,
  computeStartingRatings,
  computeStartingStars,
  recalcUserRatings,
} from '@/lib/ratings';
import type { OnboardingBody } from './schemas';

export type OnboardingResult = {
  profile: { id: string; username: string; position: OnboardingBody['position']; overall: number };
};

/** The Postgres unique-violation constraint name, if `err` (or its cause) is one. */
function uniqueViolation(err: unknown): string | null {
  for (let e = err; e && typeof e === 'object'; e = (e as { cause?: unknown }).cause) {
    const pg = e as { code?: string; constraint_name?: string; constraint?: string };
    if (pg.code === '23505') return pg.constraint_name ?? pg.constraint ?? '';
  }
  return null;
}

const alreadyOnboarded = () => new ApiError(409, 'already_onboarded', 'You already have a profile');

/** Creates the profile (with its stars), 40 attributes and 6 category ratings in one transaction. */
export async function onboard(userId: string, body: OnboardingBody): Promise<OnboardingResult> {
  const attrs = computeStartingRatings(body);
  const categories = computeCategoryRatings(attrs);
  const stars = computeStartingStars(body);

  try {
    return await db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ id: profiles.id })
        .from(profiles)
        .where(eq(profiles.id, userId));
      if (existing) throw alreadyOnboarded();

      await tx.insert(profiles).values({
        id: userId,
        username: body.username,
        position: body.position,
        coins: STARTING_COINS,
        skillMoves: stars.skillMoves,
        weakFoot: stars.weakFoot,
        overall: computeOverall(body.position, categories), // provisional; recalc sets the final one
      });
      await tx
        .insert(userAttributes)
        .values(
          attrs.map((a) => ({ userId, attributeId: a.attributeId, rating: a.rating, xp: 0 })),
        );
      await tx
        .insert(userCategoryRatings)
        .values(categories.map((c) => ({ userId, categoryId: c.categoryId, rating: c.rating })));
      const { overall } = await recalcUserRatings(tx, userId);

      return {
        profile: { id: userId, username: body.username, position: body.position, overall },
      };
    });
  } catch (err) {
    const constraint = uniqueViolation(err);
    if (constraint === 'profiles_username_unique') {
      throw new ApiError(409, 'username_taken', 'That username is taken', {
        fieldErrors: { username: ['That username is taken'] },
      });
    }
    // Two requests at once: the second insert hits the primary key after the first commits.
    if (constraint === 'profiles_pkey') throw alreadyOnboarded();
    throw err;
  }
}
