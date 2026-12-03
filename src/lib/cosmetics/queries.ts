import 'server-only';
import { and, asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { cosmetics, profiles, userCosmetics } from '@/db/schema';
import { getPlayerCard } from '@/lib/profile/queries';
import { cosmeticPublicUrl } from '@/lib/storage';
import type { CardPreview, LockerRoomDto } from './types';

/** The store: every cosmetic (cheapest first) with `owned`, plus coins and the equipped id. */
export async function getLockerRoom(userId: string): Promise<LockerRoomDto | null> {
  const [[profile], rows] = await Promise.all([
    db
      .select({ coins: profiles.coins, equippedCosmeticId: profiles.equippedCosmeticId })
      .from(profiles)
      .where(eq(profiles.id, userId))
      .limit(1),
    db
      .select({
        id: cosmetics.id,
        name: cosmetics.name,
        priceCoins: cosmetics.priceCoins,
        assetPath: cosmetics.assetPath,
        ownedBy: userCosmetics.userId,
      })
      .from(cosmetics)
      .leftJoin(
        userCosmetics,
        and(eq(userCosmetics.cosmeticId, cosmetics.id), eq(userCosmetics.userId, userId)),
      )
      .orderBy(asc(cosmetics.priceCoins), asc(cosmetics.name)),
  ]);
  if (!profile) return null;

  return {
    coins: profile.coins,
    equippedCosmeticId: profile.equippedCosmeticId,
    cosmetics: rows.map((r) => ({
      id: r.id,
      name: r.name,
      priceCoins: r.priceCoins,
      assetUrl: cosmeticPublicUrl(r.assetPath),
      owned: r.ownedBy !== null,
    })),
  };
}

/** The user's card data for the preview (without a frame), or null if not onboarded. */
export async function getCardPreview(userId: string): Promise<CardPreview | null> {
  return getPlayerCard(userId);
}
