import 'server-only';
import { and, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { profiles, userAttributes } from '@/db/schema';
import { ApiError } from '@/lib/api';
import { adjustCoins } from '@/lib/coins';
import { ATTRIBUTES } from '@/lib/constants';
import { starAttributeIds, starProgress, type StarKind } from './rules';

export type UpgradeStarResult = { kind: StarKind; stars: number; coins: number };

/**
 * Raises skill moves or weak foot by one star. The attribute target must be met, and the cost is
 * paid in the same transaction. 409 star_locked if the target isn't met or it's already 5 stars;
 * 409 insufficient_coins if the user can't afford it.
 */
export async function upgradeStar(userId: string, kind: StarKind): Promise<UpgradeStarResult> {
  return db.transaction(async (tx) => {
    // Lock the profile so two clicks can't both upgrade from the same star.
    const [profile] = await tx
      .select({ skillMoves: profiles.skillMoves, weakFoot: profiles.weakFoot })
      .from(profiles)
      .where(eq(profiles.id, userId))
      .for('update');
    if (!profile) throw new ApiError(404, 'not_found', 'Profile not found');

    const rows = await tx
      .select({ attributeId: userAttributes.attributeId, rating: userAttributes.rating })
      .from(userAttributes)
      .where(
        and(
          eq(userAttributes.userId, userId),
          inArray(userAttributes.attributeId, starAttributeIds(kind)),
        ),
      );
    const bySlug = new Map(
      rows.map((r) => [ATTRIBUTES.find((a) => a.id === r.attributeId)!.slug, r.rating]),
    );

    const progress = starProgress(kind, profile[kind], bySlug);
    if (!progress.next) {
      throw new ApiError(409, 'star_locked', `${progress.label} is already 5 stars`);
    }
    if (!progress.unlocked) {
      throw new ApiError(
        409,
        'star_locked',
        `Average ${progress.next.minAverage} across the ${progress.label} attributes first`,
      );
    }

    const coins = await adjustCoins(tx, userId, -progress.next.cost);
    await tx
      .update(profiles)
      .set({ [kind]: progress.next.stars })
      .where(eq(profiles.id, userId));
    return { kind, stars: progress.next.stars, coins };
  });
}
