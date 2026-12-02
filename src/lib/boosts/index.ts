// Matchday boosts. The exported signatures are a contract (docs/tickets/T0-scaffolding.md#6).
// T6 replaces the STUB bodies with the rules from docs/decisions.md#boosts-matchday.
import type { DbOrTx } from '@/db';
import type { Match } from '@/db/schema';
import type { CategorySlug } from '@/lib/constants';

export type ActiveBoost = {
  categoryId: number;
  categorySlug: CategorySlug;
  multiplier: number;
  sourceMatchId: string;
  expiresOn: string;
};

export type BoostMatch = Pick<
  Match,
  | 'id'
  | 'playedOn'
  | 'minutesPlayed'
  | 'goals'
  | 'assists'
  | 'shotsOnTarget'
  | 'dribblesCompleted'
  | 'passesCompleted'
  | 'tacklesWon'
  | 'saves'
  | 'cleanSheet'
>;

/** Active boosts on `today` from these matches. STUB (T6): no boosts. */
export function computeBoosts(matches: BoostMatch[], today: string): ActiveBoost[] {
  void matches;
  void today;
  return [];
}

/** The user's active boosts (today defaults to the app-time-zone date). STUB (T6): no boosts. */
export async function getActiveBoosts(
  tx: DbOrTx,
  userId: string,
  today?: string,
): Promise<ActiveBoost[]> {
  void tx;
  void userId;
  void today;
  return [];
}

/** The XP multiplier for a category given the active boosts (1 if none). STUB (T6): always 1. */
export function multiplierFor(boosts: ActiveBoost[], categoryId: number): number {
  void boosts;
  void categoryId;
  return 1;
}
