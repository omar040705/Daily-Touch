// The boost rules from docs/decisions.md#boosts-matchday, as data. Pure: no DB access.
import type { Match } from '@/db/schema';
import { BOOST_DAYS, type CategorySlug } from '@/lib/constants';
import { addDays } from '@/lib/dates';

/** The stats of a match that the boost rules look at. */
export type MatchStats = Pick<
  Match,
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

export type BoostRule = {
  categorySlug: CategorySlug;
  /** A short human-readable form of the rule, for the UI. */
  description: string;
  test: (m: MatchStats) => boolean;
};

/** A clean sheet only counts after this many minutes, so a short cameo doesn't trigger a boost. */
export const CLEAN_SHEET_MIN_MINUTES = 60;

/**
 * The rules in **priority order**: the first rule a match meets decides its one boost.
 * Hardest or most specific first, Physical last.
 */
export const BOOST_RULES: readonly BoostRule[] = [
  {
    categorySlug: 'goalkeeping',
    description: '3+ saves, or a clean sheet with 60+ minutes',
    test: (m) => m.saves >= 3 || (m.cleanSheet && m.minutesPlayed >= CLEAN_SHEET_MIN_MINUTES),
  },
  {
    categorySlug: 'mental',
    description: '2+ goals and assists combined',
    test: (m) => m.goals + m.assists >= 2,
  },
  {
    categorySlug: 'shooting',
    description: '1+ goal, or 3+ shots on target',
    test: (m) => m.goals >= 1 || m.shotsOnTarget >= 3,
  },
  {
    categorySlug: 'defending',
    description: '3+ tackles won',
    test: (m) => m.tacklesWon >= 3,
  },
  {
    categorySlug: 'technical',
    description: '1+ assist, 20+ passes completed or 3+ dribbles completed',
    test: (m) => m.assists >= 1 || m.passesCompleted >= 20 || m.dribblesCompleted >= 3,
  },
  {
    categorySlug: 'physical',
    description: '60+ minutes played',
    test: (m) => m.minutesPlayed >= 60,
  },
];

/** The category this match boosts (the first rule it meets), or null if it meets none. */
export function boostCategoryFor(match: MatchStats): CategorySlug | null {
  return BOOST_RULES.find((r) => r.test(match))?.categorySlug ?? null;
}

/** The last day (inclusive) a boost from a match played on `playedOn` is active. */
export function boostExpiresOn(playedOn: string): string {
  return addDays(playedOn, BOOST_DAYS);
}
