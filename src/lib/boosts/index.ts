// Matchday boosts. The exported signatures are a contract (docs/tickets/T0-scaffolding.md#6):
// T4 calls getActiveBoosts / multiplierFor. Rules: docs/decisions.md#boosts-matchday.
// Boosts are never stored; they're recomputed from `matches` every time.
import { and, asc, eq, gte, lte } from 'drizzle-orm';
import type { DbOrTx } from '@/db';
import { matches, type Match } from '@/db/schema';
import { BOOST_DAYS, BOOST_MULTIPLIER, CATEGORIES, type CategorySlug } from '@/lib/constants';
import { addDays, today as appToday } from '@/lib/dates';
import { boostCategoryFor, boostExpiresOn } from './rules';

export {
  BOOST_RULES,
  boostCategoryFor,
  boostExpiresOn,
  type BoostRule,
  type MatchStats,
} from './rules';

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

const categoryIdBySlug = new Map<CategorySlug, number>(CATEGORIES.map((c) => [c.slug, c.id]));

/**
 * Active boosts on `today` from these matches (pure). Each match gives at most one boost, active
 * from `playedOn` through `playedOn + BOOST_DAYS`. No stacking: one boost per category, keeping
 * the latest `expiresOn` (on a tie, the later match in the input). Sorted by category id.
 */
export function computeBoosts(matches: BoostMatch[], today: string): ActiveBoost[] {
  const byCategory = new Map<number, ActiveBoost>();
  for (const m of matches) {
    const slug = boostCategoryFor(m);
    if (!slug) continue;
    const expiresOn = boostExpiresOn(m.playedOn);
    // 'YYYY-MM-DD' strings compare correctly as strings.
    if (m.playedOn > today || today > expiresOn) continue;
    const categoryId = categoryIdBySlug.get(slug)!;
    const current = byCategory.get(categoryId);
    if (current && current.expiresOn > expiresOn) continue;
    byCategory.set(categoryId, {
      categoryId,
      categorySlug: slug,
      multiplier: BOOST_MULTIPLIER,
      sourceMatchId: m.id,
      expiresOn,
    });
  }
  return [...byCategory.values()].sort((a, b) => a.categoryId - b.categoryId);
}

/** The user's active boosts (today defaults to the app-time-zone date). */
export async function getActiveBoosts(
  tx: DbOrTx,
  userId: string,
  today: string = appToday(),
): Promise<ActiveBoost[]> {
  const rows = await tx
    .select({
      id: matches.id,
      playedOn: matches.playedOn,
      minutesPlayed: matches.minutesPlayed,
      goals: matches.goals,
      assists: matches.assists,
      shotsOnTarget: matches.shotsOnTarget,
      dribblesCompleted: matches.dribblesCompleted,
      passesCompleted: matches.passesCompleted,
      tacklesWon: matches.tacklesWon,
      saves: matches.saves,
      cleanSheet: matches.cleanSheet,
    })
    .from(matches)
    .where(
      and(
        eq(matches.userId, userId),
        gte(matches.playedOn, addDays(today, -BOOST_DAYS)),
        lte(matches.playedOn, today),
      ),
    )
    .orderBy(asc(matches.playedOn), asc(matches.id));
  return computeBoosts(rows, today);
}

/** The XP multiplier for a category given the active boosts (1 if none). */
export function multiplierFor(boosts: ActiveBoost[], categoryId: number): number {
  return boosts.find((b) => b.categoryId === categoryId)?.multiplier ?? 1;
}
