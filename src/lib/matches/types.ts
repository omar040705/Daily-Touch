import type { Match } from '@/db/schema';
import type { ActiveBoost } from '@/lib/boosts';
import type { CategorySlug } from '@/lib/constants';

export type MatchDto = {
  id: string;
  playedOn: string;
  minutesPlayed: number;
  goals: number;
  assists: number;
  shotsOnTarget: number;
  dribblesCompleted: number;
  passesCompleted: number;
  tacklesWon: number;
  saves: number;
  cleanSheet: boolean;
};

/** The one boost a match gives, and whether its window includes today. */
export type TriggeredBoost = {
  categoryId: number;
  categorySlug: CategorySlug;
  expiresOn: string;
  active: boolean;
};

export type MatchListDto = { matches: MatchDto[]; activeBoosts: ActiveBoost[] };
export type MatchDetailDto = { match: MatchDto; triggeredBoost: TriggeredBoost | null };
export type CreateMatchResult = { match: MatchDto; boostEarned: ActiveBoost | null };

export function toMatchDto(row: Match): MatchDto {
  return {
    id: row.id,
    playedOn: row.playedOn,
    minutesPlayed: row.minutesPlayed,
    goals: row.goals,
    assists: row.assists,
    shotsOnTarget: row.shotsOnTarget,
    dribblesCompleted: row.dribblesCompleted,
    passesCompleted: row.passesCompleted,
    tacklesWon: row.tacklesWon,
    saves: row.saves,
    cleanSheet: row.cleanSheet,
  };
}
