import 'server-only';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { cosmetics, profiles, userCosmetics } from '@/db/schema';
import { ApiError } from '@/lib/api/errors';
import { adjustCoins } from '@/lib/coins';
import type { EquipResult, PurchaseResult } from './types';

const notFound = () => new ApiError(404, 'not_found', 'Cosmetic not found');

/**
 * Buys a cosmetic in one transaction: records ownership, then takes the coins. If the user
 * can't afford it, adjustCoins throws 409 insufficient_coins and the ownership row is rolled back.
 */
export async function purchaseCosmetic(
  userId: string,
  cosmeticId: string,
): Promise<PurchaseResult> {
  return db.transaction(async (tx) => {
    const [cosmetic] = await tx
      .select({ id: cosmetics.id, priceCoins: cosmetics.priceCoins })
      .from(cosmetics)
      .where(eq(cosmetics.id, cosmeticId))
      .limit(1);
    if (!cosmetic) throw notFound();

    // The primary key (user_id, cosmetic_id) makes a second purchase, even a simultaneous one,
    // insert nothing.
    const inserted = await tx
      .insert(userCosmetics)
      .values({ userId, cosmeticId })
      .onConflictDoNothing()
      .returning({ cosmeticId: userCosmetics.cosmeticId });
    if (inserted.length === 0) {
      throw new ApiError(409, 'already_owned', 'You already own this item');
    }

    const coins = await adjustCoins(tx, userId, -cosmetic.priceCoins);
    return { cosmeticId, coins };
  });
}

/** Equips an owned cosmetic, or unequips with `null`. 404 if unknown, 403 if not owned. */
export async function equipCosmetic(
  userId: string,
  cosmeticId: string | null,
): Promise<EquipResult> {
  return db.transaction(async (tx) => {
    if (cosmeticId !== null) {
      const [row] = await tx
        .select({ id: cosmetics.id, ownedBy: userCosmetics.userId })
        .from(cosmetics)
        .leftJoin(
          userCosmetics,
          and(eq(userCosmetics.cosmeticId, cosmetics.id), eq(userCosmetics.userId, userId)),
        )
        .where(eq(cosmetics.id, cosmeticId))
        .limit(1);
      if (!row) throw notFound();
      if (row.ownedBy === null) {
        throw new ApiError(403, 'forbidden', "You don't own this item yet");
      }
    }

    await tx
      .update(profiles)
      .set({ equippedCosmeticId: cosmeticId })
      .where(eq(profiles.id, userId));
    return { equippedCosmeticId: cosmeticId };
  });
}
