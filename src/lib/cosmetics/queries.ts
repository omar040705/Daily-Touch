import 'server-only';
import { and, asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { cosmetics, profiles, userCategoryRatings, userCosmetics } from '@/db/schema';
import { CATEGORIES } from '@/lib/constants';
import { cosmeticPublicUrl, signedAvatarUrl } from '@/lib/storage';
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
  const [[profile], ratings] = await Promise.all([
    db
      .select({
        username: profiles.username,
        position: profiles.position,
        overall: profiles.overall,
        photoPath: profiles.photoPath,
      })
      .from(profiles)
      .where(eq(profiles.id, userId))
      .limit(1),
    db
      .select({ categoryId: userCategoryRatings.categoryId, rating: userCategoryRatings.rating })
      .from(userCategoryRatings)
      .where(eq(userCategoryRatings.userId, userId)),
  ]);
  if (!profile) return null;

  const byId = new Map(ratings.map((r) => [r.categoryId, r.rating]));
  return {
    username: profile.username,
    position: profile.position,
    overall: profile.overall,
    photoUrl: await signedAvatarUrl(profile.photoPath),
    categories: CATEGORIES.map((c) => ({
      slug: c.slug,
      name: c.name,
      rating: byId.get(c.id) ?? 1,
    })),
  };
}
