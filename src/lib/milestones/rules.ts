// Pure milestone rules (no DB), unit-tested in rules.test.ts. See docs/decisions.md#milestones.
import { MILESTONE_LIMIT, MILESTONE_REWARD } from '@/lib/constants';
import { startOfWeek } from '@/lib/dates';

export type Period = 'daily' | 'weekly';

/** The period a new milestone belongs to: today for daily, the Monday of this week for weekly. */
export function currentPeriodStart(period: Period, today: string): string {
  return period === 'daily' ? today : startOfWeek(today);
}

/** Whether another milestone fits in the period (completed ones count toward the limit). */
export function canCreate(existingCountInPeriod: number, limit: number = MILESTONE_LIMIT): boolean {
  return existingCountInPeriod < limit;
}

/** Whether a milestone belongs to the current day (daily) or week (weekly). */
export function isCurrent(
  milestone: { period: Period; periodStart: string },
  today: string,
): boolean {
  return milestone.periodStart === currentPeriodStart(milestone.period, today);
}

/** Coins paid for completing a milestone of this period. */
export function rewardFor(period: Period): number {
  return MILESTONE_REWARD[period];
}
