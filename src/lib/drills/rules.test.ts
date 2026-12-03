import { describe, expect, it } from 'vitest';
import { BOOST_MULTIPLIER, DRILL_DAILY_LIMIT } from '@/lib/constants';
import {
  difficultyFor,
  isAtDailyLimit,
  isBoosted,
  remainingToday,
  xpWithMultiplier,
} from './rules';

describe('xpWithMultiplier', () => {
  it('gives the base points with no boost', () => {
    expect(xpWithMultiplier(10, 1)).toBe(10);
    expect(xpWithMultiplier(20, 1)).toBe(20);
    expect(xpWithMultiplier(35, 1)).toBe(35);
  });

  it('applies the 1.5× boost and rounds half up', () => {
    expect(xpWithMultiplier(10, BOOST_MULTIPLIER)).toBe(15);
    expect(xpWithMultiplier(20, BOOST_MULTIPLIER)).toBe(30);
    expect(xpWithMultiplier(35, BOOST_MULTIPLIER)).toBe(53); // 52.5 → 53
  });

  it('rounds to the nearest integer for other multipliers', () => {
    expect(xpWithMultiplier(35, 1.25)).toBe(44); // 43.75
    expect(xpWithMultiplier(10, 1.33)).toBe(13); // 13.3
  });

  it('always returns an integer (applyXp needs one)', () => {
    for (const p of [10, 20, 35]) {
      for (const m of [1, 1.1, 1.5, 2]) expect(Number.isInteger(xpWithMultiplier(p, m))).toBe(true);
    }
  });

  it('rejects nonsense input', () => {
    expect(() => xpWithMultiplier(-1, 1)).toThrow();
    expect(() => xpWithMultiplier(10, 0)).toThrow();
    expect(() => xpWithMultiplier(10, Number.NaN)).toThrow();
  });
});

describe('isBoosted', () => {
  it('is true only when the multiplier changes the reward', () => {
    expect(isBoosted(1)).toBe(false);
    expect(isBoosted(BOOST_MULTIPLIER)).toBe(true);
  });
});

describe('daily limit', () => {
  it('uses a limit of 3', () => {
    expect(DRILL_DAILY_LIMIT).toBe(3);
  });

  it('allows the 1st to 3rd completion and blocks the 4th', () => {
    expect(isAtDailyLimit(0)).toBe(false);
    expect(isAtDailyLimit(1)).toBe(false);
    expect(isAtDailyLimit(2)).toBe(false); // this request would be the 3rd: allowed
    expect(isAtDailyLimit(3)).toBe(true); // this request would be the 4th: 429
    expect(isAtDailyLimit(7)).toBe(true);
  });

  it('honours a custom limit', () => {
    expect(isAtDailyLimit(4, 5)).toBe(false);
    expect(isAtDailyLimit(5, 5)).toBe(true);
  });

  it('counts the remaining completions, never below 0', () => {
    expect(remainingToday(0)).toBe(3);
    expect(remainingToday(2)).toBe(1);
    expect(remainingToday(3)).toBe(0);
    expect(remainingToday(9)).toBe(0);
  });
});

describe('difficultyFor', () => {
  it('maps the standard point values', () => {
    expect(difficultyFor(10)).toBe('easy');
    expect(difficultyFor(20)).toBe('medium');
    expect(difficultyFor(35)).toBe('hard');
    expect(difficultyFor(15)).toBeNull();
  });
});
