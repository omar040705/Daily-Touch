// Response shapes for the drill routes (docs/api.md#drills-t4). Type-only, safe for client code.
import type { ActiveBoost } from '@/lib/boosts';
import type { CategorySlug } from '@/lib/constants';

export type CategoryDto = { id: number; slug: CategorySlug; name: string };
export type CategoryRatingDto = CategoryDto & { rating: number };

export type DrillDto = {
  id: string;
  name: string;
  description: string;
  points: number;
  coinReward: number;
  attribute: { id: number; slug: string; name: string };
  category: CategoryDto;
  /** The user has an active boost for the drill's category. */
  boosted: boolean;
};

export type DrillDetailDto = {
  drill: DrillDto;
  completionsToday: number;
  dailyLimit: number;
  activeBoost: ActiveBoost | null;
};

export type CompleteDrillResult = {
  completion: { id: string; completedAt: string };
  xpAwarded: number;
  boostApplied: boolean;
  coinsAwarded: number;
  /** The new coin balance. */
  coins: number;
  attribute: { id: number; oldRating: number; newRating: number; xp: number; xpToNext: number };
  category: CategoryRatingDto;
  overall: number;
};

export type DrillHistoryItem = {
  id: string;
  completedAt: string;
  drill: { id: string; name: string };
  attribute: { id: number; slug: string; name: string };
};

export type DrillHistoryPage = { completions: DrillHistoryItem[]; nextBefore: string | null };
