import { describe, expect, it } from 'vitest';
import { addDays, startOfToday, startOfWeek, toAppDate, today } from './dates';

describe('today / toAppDate', () => {
  it('11:30 PM Eastern is still today, though it is already tomorrow in UTC', () => {
    // 2026-03-02 23:30 EST = 2026-03-03 04:30 UTC
    const now = new Date('2026-03-03T04:30:00Z');
    expect(today(now)).toBe('2026-03-02');
    expect(toAppDate(now)).toBe('2026-03-02');
  });

  it('11:30 PM Eastern in summer (EDT)', () => {
    // 2026-07-15 23:30 EDT = 2026-07-16 03:30 UTC
    expect(today(new Date('2026-07-16T03:30:00Z'))).toBe('2026-07-15');
  });

  it('midnight Eastern starts the next day', () => {
    expect(today(new Date('2026-01-10T05:00:00Z'))).toBe('2026-01-10');
    expect(today(new Date('2026-01-10T04:59:59Z'))).toBe('2026-01-09');
  });
});

describe('addDays', () => {
  it('crosses month and year boundaries', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-03-01', 7)).toBe('2026-03-08');
  });

  it('is not affected by daylight saving', () => {
    expect(addDays('2026-03-07', 1)).toBe('2026-03-08');
    expect(addDays('2026-03-08', 1)).toBe('2026-03-09');
    expect(addDays('2026-11-01', 1)).toBe('2026-11-02');
  });

  it('rejects malformed dates', () => {
    expect(() => addDays('2026-1-1', 1)).toThrow();
  });
});

describe('startOfWeek', () => {
  it('returns the Monday', () => {
    expect(startOfWeek('2026-12-02')).toBe('2026-11-30'); // Wednesday
    expect(startOfWeek('2026-11-30')).toBe('2026-11-30'); // Monday
    expect(startOfWeek('2026-12-06')).toBe('2026-11-30'); // Sunday belongs to the week before
  });

  it('handles a week that crosses a month boundary', () => {
    expect(startOfWeek('2026-10-01')).toBe('2026-09-28');
  });

  it('handles a week that crosses a year boundary', () => {
    expect(startOfWeek('2027-01-01')).toBe('2026-12-28'); // Friday
    expect(startOfWeek('2027-01-03')).toBe('2026-12-28'); // Sunday
  });
});

describe('startOfToday', () => {
  it('is 04:00 UTC on a summer day (EDT)', () => {
    expect(startOfToday(new Date('2026-07-15T18:00:00Z')).toISOString()).toBe(
      '2026-07-15T04:00:00.000Z',
    );
  });

  it('is 05:00 UTC on a winter day (EST)', () => {
    expect(startOfToday(new Date('2026-01-15T18:00:00Z')).toISOString()).toBe(
      '2026-01-15T05:00:00.000Z',
    );
  });

  it('uses the Eastern date late at night', () => {
    // 23:30 EST on Jan 15 is Jan 16 in UTC
    expect(startOfToday(new Date('2026-01-16T04:30:00Z')).toISOString()).toBe(
      '2026-01-15T05:00:00.000Z',
    );
  });

  it('on the day daylight saving starts (2026-03-08), midnight was still EST', () => {
    // 10:00 EDT on Mar 8 = 14:00 UTC
    expect(startOfToday(new Date('2026-03-08T14:00:00Z')).toISOString()).toBe(
      '2026-03-08T05:00:00.000Z',
    );
    expect(startOfToday(new Date('2026-03-09T14:00:00Z')).toISOString()).toBe(
      '2026-03-09T04:00:00.000Z',
    );
  });

  it('on the day daylight saving ends (2026-11-01), midnight was still EDT', () => {
    // 10:00 EST on Nov 1 = 15:00 UTC
    expect(startOfToday(new Date('2026-11-01T15:00:00Z')).toISOString()).toBe(
      '2026-11-01T04:00:00.000Z',
    );
    expect(startOfToday(new Date('2026-11-02T15:00:00Z')).toISOString()).toBe(
      '2026-11-02T05:00:00.000Z',
    );
  });

  it('defaults to the real current time', () => {
    const start = startOfToday();
    expect(toAppDate(start)).toBe(today());
    expect(start.getTime()).toBeLessThanOrEqual(Date.now());
  });
});
