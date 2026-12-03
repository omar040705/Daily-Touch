// Response shapes for the milestone routes (docs/api.md#milestones-t5). Safe for client code.
import type { Milestone } from '@/db/schema';
import { rewardFor, type Period } from './rules';

export type MilestoneDto = {
  id: string;
  title: string;
  period: Period;
  periodStart: string;
  completed: boolean;
  rewardCoins: number;
};

export type UpdateMilestoneResult = {
  milestone: MilestoneDto;
  /** 0 when only the title changed. */
  coinsAwarded: number;
  /** The coin balance after this request. */
  coins: number;
};

export function toMilestoneDto(row: Milestone): MilestoneDto {
  return {
    id: row.id,
    title: row.title,
    period: row.period,
    periodStart: row.periodStart,
    completed: row.completed,
    rewardCoins: rewardFor(row.period),
  };
}
