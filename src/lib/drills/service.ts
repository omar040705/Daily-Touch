import 'server-only';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { drillCompletions, profiles } from '@/db/schema';
import { ApiError } from '@/lib/api/errors';
import { getActiveBoosts, multiplierFor } from '@/lib/boosts';
import { adjustCoins } from '@/lib/coins';
import { DRILL_DAILY_LIMIT, type CategorySlug } from '@/lib/constants';
import { applyXp } from '@/lib/ratings';
import { countCompletionsToday, findDrill } from './queries';
import { isAtDailyLimit, isBoosted, xpWithMultiplier } from './rules';
import type { CompleteDrillResult } from './types';

const notFound = () => new ApiError(404, 'not_found', 'Drill not found');

/**
 * Completes a drill for the user: records it, gives (possibly boosted) XP to its attribute and
 * coins to the user. Everything happens in one transaction, so a failure saves nothing.
 * Throws 404 for an unknown drill, 429 rate_limited after DRILL_DAILY_LIMIT completions today.
 */
export async function completeDrill(userId: string, drillId: string): Promise<CompleteDrillResult> {
  return db.transaction(async (tx) => {
    // 1. The drill.
    const drill = await findDrill(tx, drillId);
    if (!drill) throw notFound();

    // 2. Daily limit. Lock the profile row first so two fast clicks are serialised: the second
    //    waits here until the first commits, then sees its completion in the count.
    const [profile] = await tx
      .select({ id: profiles.id })
      .from(profiles)
      .where(eq(profiles.id, userId))
      .for('update');
    if (!profile) throw new ApiError(403, 'onboarding_required', 'Finish onboarding first');

    const completionsToday = await countCompletionsToday(tx, userId, drillId);
    if (isAtDailyLimit(completionsToday)) {
      throw new ApiError(
        429,
        'rate_limited',
        `You can complete a drill ${DRILL_DAILY_LIMIT} times a day. Try again tomorrow.`,
        { completionsToday, dailyLimit: DRILL_DAILY_LIMIT },
      );
    }

    // 3. XP, boosted if the drill's category has an active boost.
    const boosts = await getActiveBoosts(tx, userId);
    const multiplier = multiplierFor(boosts, drill.categoryId);
    const xpAwarded = xpWithMultiplier(drill.points, multiplier);

    // 4. Record the completion.
    const [completion] = await tx
      .insert(drillCompletions)
      .values({ userId, drillId })
      .returning({ id: drillCompletions.id, completedAt: drillCompletions.completedAt });

    // 5. Attribute XP → rating, category and overall.
    const result = await applyXp(tx, userId, drill.attributeId, xpAwarded);

    // 6. Coins (never boosted).
    const coins = await adjustCoins(tx, userId, drill.coinReward);

    return {
      completion: { id: completion.id, completedAt: completion.completedAt.toISOString() },
      xpAwarded,
      boostApplied: isBoosted(multiplier),
      coinsAwarded: drill.coinReward,
      coins,
      attribute: {
        id: result.attributeId,
        oldRating: result.oldRating,
        newRating: result.newRating,
        xp: result.xp,
        xpToNext: result.xpToNext,
      },
      category: {
        id: drill.categoryId,
        slug: drill.categorySlug as CategorySlug,
        name: drill.categoryName,
        rating: result.categoryRating,
      },
      overall: result.overall,
    };
  });
}
