import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { cosmetics, profiles, userAttributes, userCategoryRatings } from '@/db/schema';
import type { Position } from '@/lib/constants';
import type { PlayerCardData } from './card-stats';
import { cosmeticPublicUrl, signedAvatarUrl } from '@/lib/storage';
import { toCardStats } from './card-stats';
import {
  toAttributeStats,
  toCategoryRatings,
  type AttributeStats,
  type CategoryRating,
} from './stats';

export type { AttributeStat, AttributeStats, CategoryRating } from './stats';

export type CosmeticDto = { id: string; name: string; priceCoins: number; assetUrl: string };

export type ProfileDto = {
  id: string;
  username: string;
  position: Position;
  coins: number;
  overall: number;
  photoUrl: string | null;
  crestUrl: string | null;
  skillMoves: number;
  weakFoot: number;
  equippedCosmetic: CosmeticDto | null;
};

function categoryRows(userId: string) {
  return db
    .select({ categoryId: userCategoryRatings.categoryId, rating: userCategoryRatings.rating })
    .from(userCategoryRatings)
    .where(eq(userCategoryRatings.userId, userId))
    .orderBy(asc(userCategoryRatings.categoryId));
}

/** The user's profile (with equipped cosmetic) and category ratings, or null if not onboarded. */
export async function getProfileDto(
  userId: string,
): Promise<{ profile: ProfileDto; categories: CategoryRating[] } | null> {
  const [[row], ratings] = await Promise.all([
    db
      .select({
        id: profiles.id,
        username: profiles.username,
        position: profiles.position,
        coins: profiles.coins,
        overall: profiles.overall,
        photoPath: profiles.photoPath,
        crestPath: profiles.crestPath,
        skillMoves: profiles.skillMoves,
        weakFoot: profiles.weakFoot,
        cosmeticId: cosmetics.id,
        cosmeticName: cosmetics.name,
        cosmeticPrice: cosmetics.priceCoins,
        cosmeticAssetPath: cosmetics.assetPath,
      })
      .from(profiles)
      .leftJoin(cosmetics, eq(cosmetics.id, profiles.equippedCosmeticId))
      .where(eq(profiles.id, userId))
      .limit(1),
    categoryRows(userId),
  ]);
  if (!row) return null;

  const equippedCosmetic =
    row.cosmeticId && row.cosmeticName && row.cosmeticAssetPath && row.cosmeticPrice !== null
      ? {
          id: row.cosmeticId,
          name: row.cosmeticName,
          priceCoins: row.cosmeticPrice,
          assetUrl: cosmeticPublicUrl(row.cosmeticAssetPath),
        }
      : null;

  const [photoUrl, crestUrl] = await Promise.all([
    signedAvatarUrl(row.photoPath),
    signedAvatarUrl(row.crestPath),
  ]);

  return {
    profile: {
      id: row.id,
      username: row.username,
      position: row.position,
      coins: row.coins,
      overall: row.overall,
      photoUrl,
      crestUrl,
      skillMoves: row.skillMoves,
      weakFoot: row.weakFoot,
      equippedCosmetic,
    },
    categories: toCategoryRatings(ratings),
  };
}

/** Every category with its attributes, ratings and XP progress (docs/api.md#get-apistatsattributes). */
export async function getAttributeStats(userId: string): Promise<AttributeStats> {
  const [ratings, attrs] = await Promise.all([
    categoryRows(userId),
    db
      .select({
        attributeId: userAttributes.attributeId,
        rating: userAttributes.rating,
        xp: userAttributes.xp,
      })
      .from(userAttributes)
      .where(eq(userAttributes.userId, userId)),
  ]);
  return toAttributeStats(ratings, attrs);
}

/** Everything the player card shows except the frame, or null if not onboarded. */
export async function getPlayerCard(userId: string): Promise<PlayerCardData | null> {
  const [dto, stats] = await Promise.all([getProfileDto(userId), getAttributeStats(userId)]);
  if (!dto) return null;
  return toPlayerCard(dto.profile, stats);
}

/** Card data from rows the caller already has (the profile page loads both anyway). */
export function toPlayerCard(profile: ProfileDto, stats: AttributeStats): PlayerCardData {
  return {
    username: profile.username,
    position: profile.position,
    overall: profile.overall,
    photoUrl: profile.photoUrl,
    crestUrl: profile.crestUrl,
    skillMoves: profile.skillMoves,
    weakFoot: profile.weakFoot,
    stats: toCardStats(profile.position, stats),
  };
}
