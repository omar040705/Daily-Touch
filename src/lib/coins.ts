import { and, eq, gte, sql } from 'drizzle-orm';
import type { DbOrTx } from '@/db';
import { profiles } from '@/db/schema';
import { ApiError } from './api/errors';

/**
 * Atomically adds `delta` (may be negative) to the user's coins and returns the new balance.
 * Throws 409 insufficient_coins if the balance would go below 0. Call it inside the same
 * transaction as the write that earns or spends the coins. See docs/decisions.md#coins.
 */
export async function adjustCoins(tx: DbOrTx, userId: string, delta: number): Promise<number> {
  if (!Number.isInteger(delta))
    throw new Error(`adjustCoins: delta must be an integer, got ${delta}`);
  const rows = await tx
    .update(profiles)
    .set({ coins: sql`${profiles.coins} + ${delta}` })
    .where(and(eq(profiles.id, userId), gte(sql`${profiles.coins} + ${delta}`, 0)))
    .returning({ coins: profiles.coins });
  if (rows.length === 0) {
    throw new ApiError(409, 'insufficient_coins', 'Not enough coins');
  }
  return rows[0].coins;
}
