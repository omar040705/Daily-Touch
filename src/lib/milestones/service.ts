import 'server-only';
import { and, count, eq } from 'drizzle-orm';
import { db, type Tx } from '@/db';
import { milestones, profiles } from '@/db/schema';
import { ApiError } from '@/lib/api/errors';
import { adjustCoins } from '@/lib/coins';
import { MILESTONE_LIMIT } from '@/lib/constants';
import { today } from '@/lib/dates';
import { canCreate, currentPeriodStart, isCurrent, rewardFor } from './rules';
import type { CreateMilestoneBody, UpdateMilestoneBody } from './schemas';
import { toMilestoneDto, type MilestoneDto, type UpdateMilestoneResult } from './types';

const notFound = () => new ApiError(404, 'not_found', 'Milestone not found');
const pastPeriod = () =>
  new ApiError(
    409,
    'conflict',
    'This goal is from a past day or week and can no longer be changed',
  );

/** Locks the user's profile row (serialises this user's milestone writes) and returns coins. */
async function lockProfile(tx: Tx, userId: string): Promise<number> {
  const [profile] = await tx
    .select({ coins: profiles.coins })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .for('update');
  if (!profile) throw new ApiError(403, 'onboarding_required', 'Finish onboarding first');
  return profile.coins;
}

/** The user's milestone, row-locked. Someone else's id is a 404, never a 403. */
async function findOwnMilestone(tx: Tx, userId: string, id: string) {
  const [row] = await tx
    .select()
    .from(milestones)
    .where(and(eq(milestones.id, id), eq(milestones.userId, userId)))
    .for('update');
  if (!row) throw notFound();
  return row;
}

/** Creates a milestone in the current period. Throws 409 milestone_limit at the limit. */
export async function createMilestone(
  userId: string,
  body: CreateMilestoneBody,
): Promise<{ milestone: MilestoneDto }> {
  return db.transaction(async (tx) => {
    // The lock makes "count, then insert" safe against two creates at once.
    await lockProfile(tx, userId);
    const periodStart = currentPeriodStart(body.period, today());

    // Completed milestones count too, so delete-and-recreate can't get past the limit.
    const [{ n }] = await tx
      .select({ n: count() })
      .from(milestones)
      .where(
        and(
          eq(milestones.userId, userId),
          eq(milestones.period, body.period),
          eq(milestones.periodStart, periodStart),
        ),
      );
    if (!canCreate(n)) {
      const when = body.period === 'daily' ? 'today' : 'this week';
      throw new ApiError(
        409,
        'milestone_limit',
        `You already have ${MILESTONE_LIMIT} ${body.period} goals ${when}.`,
        { limit: MILESTONE_LIMIT, period: body.period },
      );
    }

    const [row] = await tx
      .insert(milestones)
      .values({ userId, title: body.title, period: body.period, periodStart })
      .returning();
    return { milestone: toMilestoneDto(row) };
  });
}

/**
 * Renames and/or completes a milestone. Completing pays the period's reward exactly once:
 * a conditional `UPDATE … WHERE completed = false` means a second (or simultaneous) request
 * finds no row and gets 409 already_completed. Past-period milestones are read-only (409).
 */
export async function updateMilestone(
  userId: string,
  id: string,
  body: UpdateMilestoneBody,
): Promise<UpdateMilestoneResult> {
  return db.transaction(async (tx) => {
    const row = await findOwnMilestone(tx, userId, id);
    if (!isCurrent(row, today())) throw pastPeriod();

    if (!body.completed) {
      // Claimed goals are locked, so the reward can't be "moved" to a different goal by renaming.
      if (row.completed) throw new ApiError(409, 'conflict', "A claimed goal can't be renamed");
      const [updated] = await tx
        .update(milestones)
        .set({ title: body.title })
        .where(and(eq(milestones.id, id), eq(milestones.userId, userId)))
        .returning();
      const [{ coins }] = await tx
        .select({ coins: profiles.coins })
        .from(profiles)
        .where(eq(profiles.id, userId));
      return { milestone: toMilestoneDto(updated), coinsAwarded: 0, coins };
    }

    const [updated] = await tx
      .update(milestones)
      .set({ completed: true, ...(body.title !== undefined && { title: body.title }) })
      .where(
        and(eq(milestones.id, id), eq(milestones.userId, userId), eq(milestones.completed, false)),
      )
      .returning();
    if (!updated) {
      throw new ApiError(409, 'already_completed', 'You already claimed this goal');
    }

    const reward = rewardFor(updated.period);
    const coins = await adjustCoins(tx, userId, reward);
    return { milestone: toMilestoneDto(updated), coinsAwarded: reward, coins };
  });
}

/** Deletes an uncompleted, current-period milestone. Completed ones → 409 conflict. */
export async function deleteMilestone(userId: string, id: string): Promise<void> {
  await db.transaction(async (tx) => {
    const row = await findOwnMilestone(tx, userId, id);
    if (row.completed) {
      throw new ApiError(409, 'conflict', "A claimed goal can't be deleted");
    }
    if (!isCurrent(row, today())) throw pastPeriod();
    await tx.delete(milestones).where(and(eq(milestones.id, id), eq(milestones.userId, userId)));
  });
}
