import { describe, expect, it } from 'vitest';
import { addDays, today } from '@/lib/dates';
import { formatLongDate, formatShortDate, triggeredBoostFor } from './rules';
import { matchInputSchema, matchPatchSchema } from './schemas';

const valid = {
  playedOn: today(),
  minutesPlayed: 90,
  goals: 1,
  assists: 0,
  shotsOnTarget: 2,
  dribblesCompleted: 0,
  passesCompleted: 10,
  tacklesWon: 0,
};

describe('matchInputSchema', () => {
  it('accepts a match today and defaults saves and cleanSheet', () => {
    expect(matchInputSchema.parse(valid)).toEqual({ ...valid, saves: 0, cleanSheet: false });
  });

  it('rejects a future date', () => {
    expect(matchInputSchema.safeParse({ ...valid, playedOn: addDays(today(), 1) }).success).toBe(
      false,
    );
  });

  it('rejects malformed dates', () => {
    for (const playedOn of ['2026-02-30', '12/02/2026', '', 'yesterday']) {
      expect(matchInputSchema.safeParse({ ...valid, playedOn }).success).toBe(false);
    }
  });

  it('enforces the ranges from schema.md', () => {
    const ok = (patch: object) => matchInputSchema.safeParse({ ...valid, ...patch }).success;
    expect(ok({ minutesPlayed: 150 })).toBe(true);
    expect(ok({ minutesPlayed: 151 })).toBe(false);
    expect(ok({ passesCompleted: 500 })).toBe(true);
    expect(ok({ passesCompleted: 501 })).toBe(false);
    expect(ok({ goals: 99 })).toBe(true);
    expect(ok({ goals: 100 })).toBe(false);
    expect(ok({ saves: 100 })).toBe(false);
    expect(ok({ tacklesWon: -1 })).toBe(false);
    expect(ok({ assists: 1.5 })).toBe(false);
    expect(ok({ goals: '1' })).toBe(false);
    expect(ok({ cleanSheet: 'yes' })).toBe(false);
  });

  it('requires every outfield stat', () => {
    const { goals: _goals, ...rest } = valid;
    void _goals;
    expect(matchInputSchema.safeParse(rest).success).toBe(false);
  });
});

describe('matchPatchSchema', () => {
  it('accepts a single field and adds no defaults', () => {
    expect(matchPatchSchema.parse({ goals: 0 })).toEqual({ goals: 0 });
  });

  it('rejects an empty body', () => {
    expect(matchPatchSchema.safeParse({}).success).toBe(false);
  });

  it('still validates ranges and the date', () => {
    expect(matchPatchSchema.safeParse({ goals: 100 }).success).toBe(false);
    expect(matchPatchSchema.safeParse({ playedOn: addDays(today(), 1) }).success).toBe(false);
  });
});

describe('triggeredBoostFor', () => {
  const D = '2026-12-02';
  const base = { ...valid, id: 'm1', playedOn: D, saves: 0, cleanSheet: false };

  it('gives the category and expiry, active inside the window', () => {
    expect(triggeredBoostFor({ ...base, playedOn: D }, D)).toEqual({
      categoryId: 3,
      categorySlug: 'shooting',
      expiresOn: '2026-12-09',
      active: true,
    });
  });

  it('is inactive after the window', () => {
    expect(triggeredBoostFor(base, '2026-12-10')?.active).toBe(false);
  });

  it('is null for a match with no boost', () => {
    expect(
      triggeredBoostFor({ ...base, minutesPlayed: 20, goals: 0, passesCompleted: 0 }, D),
    ).toBeNull();
  });
});

describe('date labels', () => {
  it('formats calendar dates without shifting the day', () => {
    expect(formatShortDate('2026-12-09')).toBe('Dec 9');
    expect(formatShortDate('2027-01-01')).toBe('Jan 1');
    expect(formatLongDate('2026-12-09')).toBe('Wed, Dec 9, 2026');
  });
});
