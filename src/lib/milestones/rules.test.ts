import { describe, expect, it } from 'vitest';
import { MILESTONE_LIMIT } from '@/lib/constants';
import { canCreate, currentPeriodStart, isCurrent, rewardFor } from './rules';
import { createMilestoneSchema, milestoneListQuerySchema, updateMilestoneSchema } from './schemas';

describe('currentPeriodStart', () => {
  it('is today for daily goals', () => {
    expect(currentPeriodStart('daily', '2026-12-02')).toBe('2026-12-02');
  });

  it('is the Monday of this week for weekly goals', () => {
    expect(currentPeriodStart('weekly', '2026-12-02')).toBe('2026-11-30'); // Wednesday
    expect(currentPeriodStart('weekly', '2026-11-30')).toBe('2026-11-30'); // Monday itself
    expect(currentPeriodStart('weekly', '2026-12-06')).toBe('2026-11-30'); // Sunday
    expect(currentPeriodStart('weekly', '2026-12-07')).toBe('2026-12-07'); // next Monday
  });

  it('handles weeks that cross a month or year', () => {
    expect(currentPeriodStart('weekly', '2027-01-01')).toBe('2026-12-28');
  });
});

describe('canCreate', () => {
  it('allows up to 3 per period and refuses the 4th', () => {
    expect(MILESTONE_LIMIT).toBe(3);
    expect(canCreate(0)).toBe(true);
    expect(canCreate(2)).toBe(true);
    expect(canCreate(3)).toBe(false);
    expect(canCreate(5)).toBe(false);
  });
});

describe('isCurrent', () => {
  const today = '2026-12-02'; // Wednesday

  it('only today counts for daily goals', () => {
    expect(isCurrent({ period: 'daily', periodStart: '2026-12-02' }, today)).toBe(true);
    expect(isCurrent({ period: 'daily', periodStart: '2026-12-01' }, today)).toBe(false);
  });

  it('this Monday counts for weekly goals, last Monday does not', () => {
    expect(isCurrent({ period: 'weekly', periodStart: '2026-11-30' }, today)).toBe(true);
    expect(isCurrent({ period: 'weekly', periodStart: '2026-11-23' }, today)).toBe(false);
  });

  it("a weekly goal expires on Monday even though it's the same calendar week number", () => {
    expect(isCurrent({ period: 'weekly', periodStart: '2026-11-30' }, '2026-12-07')).toBe(false);
  });
});

describe('rewardFor', () => {
  it('pays 20 for daily and 75 for weekly', () => {
    expect(rewardFor('daily')).toBe(20);
    expect(rewardFor('weekly')).toBe(75);
  });
});

describe('schemas', () => {
  it('trims titles and rejects empty or over-long ones', () => {
    expect(createMilestoneSchema.parse({ title: '  Run 5k ', period: 'daily' }).title).toBe(
      'Run 5k',
    );
    expect(createMilestoneSchema.safeParse({ title: '   ', period: 'daily' }).success).toBe(false);
    expect(
      createMilestoneSchema.safeParse({ title: 'x'.repeat(101), period: 'daily' }).success,
    ).toBe(false);
    expect(
      createMilestoneSchema.safeParse({ title: 'x'.repeat(100), period: 'weekly' }).success,
    ).toBe(true);
  });

  it('rejects unknown periods and ignores a client-sent periodStart', () => {
    expect(createMilestoneSchema.safeParse({ title: 'a', period: 'monthly' }).success).toBe(false);
    expect(
      createMilestoneSchema.parse({ title: 'a', period: 'daily', periodStart: '2020-01-01' }),
    ).toEqual({ title: 'a', period: 'daily' });
    expect(milestoneListQuerySchema.safeParse({ period: 'yearly' }).success).toBe(false);
  });

  it('PATCH needs at least one field and only accepts completed: true', () => {
    expect(updateMilestoneSchema.safeParse({}).success).toBe(false);
    expect(updateMilestoneSchema.safeParse({ completed: false }).success).toBe(false);
    expect(updateMilestoneSchema.safeParse({ completed: true }).success).toBe(true);
    expect(updateMilestoneSchema.safeParse({ title: 'New' }).success).toBe(true);
    expect(updateMilestoneSchema.safeParse({ title: 'New', completed: true }).success).toBe(true);
  });
});
