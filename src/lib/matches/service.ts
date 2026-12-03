import 'server-only';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { matches } from '@/db/schema';
import { ApiError } from '@/lib/api';
import { computeBoosts } from '@/lib/boosts';
import { today } from '@/lib/dates';
import type { MatchInput, MatchPatch } from './schemas';
import { toMatchDto, type CreateMatchResult, type MatchDto } from './types';

const notFound = () => new ApiError(404, 'not_found', 'Match not found');

/** Logs a match. `boostEarned` is the boost it gives, if that boost is active today. */
export async function createMatch(userId: string, input: MatchInput): Promise<CreateMatchResult> {
  const [row] = await db
    .insert(matches)
    .values({ ...input, userId })
    .returning();
  // A match gives at most one boost, so this is that boost (or none / already expired).
  const [boostEarned = null] = computeBoosts([row], today());
  return { match: toMatchDto(row), boostEarned };
}

/** Changes some fields of one of the user's matches. Boosts follow automatically. */
export async function updateMatch(
  userId: string,
  id: string,
  patch: MatchPatch,
): Promise<MatchDto> {
  const [row] = await db
    .update(matches)
    .set(patch)
    .where(and(eq(matches.id, id), eq(matches.userId, userId)))
    .returning();
  if (!row) throw notFound();
  return toMatchDto(row);
}

/** Deletes one of the user's matches. */
export async function deleteMatch(userId: string, id: string): Promise<void> {
  const deleted = await db
    .delete(matches)
    .where(and(eq(matches.id, id), eq(matches.userId, userId)))
    .returning({ id: matches.id });
  if (deleted.length === 0) throw notFound();
}
