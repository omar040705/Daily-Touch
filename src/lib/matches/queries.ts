import 'server-only';
import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { matches, profiles } from '@/db/schema';
import { getActiveBoosts } from '@/lib/boosts';
import type { Position } from '@/lib/constants';
import { today } from '@/lib/dates';
import { triggeredBoostFor } from './rules';
import { toMatchDto, type MatchDetailDto, type MatchDto, type MatchListDto } from './types';

/** The user's matches, newest first, and their active boosts. */
export async function listMatches(userId: string): Promise<MatchListDto> {
  const [rows, activeBoosts] = await Promise.all([
    db
      .select()
      .from(matches)
      .where(eq(matches.userId, userId))
      .orderBy(desc(matches.playedOn), desc(matches.id)),
    getActiveBoosts(db, userId),
  ]);
  return { matches: rows.map(toMatchDto), activeBoosts };
}

/** One of the user's matches, or null (also null if it belongs to someone else). */
export async function findMatch(userId: string, id: string): Promise<MatchDto | null> {
  const [row] = await db
    .select()
    .from(matches)
    .where(and(eq(matches.id, id), eq(matches.userId, userId)))
    .limit(1);
  return row ? toMatchDto(row) : null;
}

/** One of the user's matches with the boost it triggered, or null. `id` must be a valid uuid. */
export async function getMatchDetail(userId: string, id: string): Promise<MatchDetailDto | null> {
  const match = await findMatch(userId, id);
  if (!match) return null;
  return { match, triggeredBoost: triggeredBoostFor(match, today()) };
}

/** The user's position, to decide whether the match form shows the goalkeeping section. */
export async function getUserPosition(userId: string): Promise<Position | null> {
  const [row] = await db
    .select({ position: profiles.position })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  return row?.position ?? null;
}
