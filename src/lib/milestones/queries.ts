import 'server-only';
import { and, asc, eq, or } from 'drizzle-orm';
import { db } from '@/db';
import { milestones } from '@/db/schema';
import { today as appToday } from '@/lib/dates';
import { currentPeriodStart, type Period } from './rules';
import { toMilestoneDto, type MilestoneDto } from './types';

const PERIODS: Period[] = ['daily', 'weekly'];

/**
 * The user's milestones for the current day and/or week (never past periods).
 *
 * Order: daily before weekly, then by title. api.md asks for "oldest first", but the
 * `milestones` table has no creation timestamp and its ids are random, so true creation
 * order needs a `created_at` column (a schema change, see the T5 PR notes).
 */
export async function listCurrentMilestones(
  userId: string,
  period?: Period,
  today: string = appToday(),
): Promise<MilestoneDto[]> {
  const periods = period ? [period] : PERIODS;
  const rows = await db
    .select()
    .from(milestones)
    .where(
      and(
        eq(milestones.userId, userId),
        or(
          ...periods.map((p) =>
            and(eq(milestones.period, p), eq(milestones.periodStart, currentPeriodStart(p, today))),
          ),
        ),
      ),
    )
    .orderBy(asc(milestones.period), asc(milestones.title), asc(milestones.id));
  return rows.map(toMilestoneDto);
}
