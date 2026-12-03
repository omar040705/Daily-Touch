// Pure drill rules (no DB), unit-tested in rules.test.ts. See docs/decisions.md#drills.
import { DRILL_DAILY_LIMIT } from '@/lib/constants';

/** Points and coins for each difficulty (docs/decisions.md#drills). */
export const DRILL_DIFFICULTIES = {
  easy: { points: 10, coinReward: 5 },
  medium: { points: 20, coinReward: 10 },
  hard: { points: 35, coinReward: 15 },
} as const;

export type Difficulty = keyof typeof DRILL_DIFFICULTIES;

/** The difficulty whose points match, or null for a non-standard value. */
export function difficultyFor(points: number): Difficulty | null {
  for (const [name, d] of Object.entries(DRILL_DIFFICULTIES)) {
    if (d.points === points) return name as Difficulty;
  }
  return null;
}

/** XP awarded for a drill: `round(points × multiplier)`. Coins are never boosted. */
export function xpWithMultiplier(points: number, multiplier: number): number {
  if (!Number.isFinite(points) || points < 0) throw new Error(`Invalid points: ${points}`);
  if (!Number.isFinite(multiplier) || multiplier <= 0) {
    throw new Error(`Invalid multiplier: ${multiplier}`);
  }
  return Math.round(points * multiplier);
}

/** Whether a boost changed the reward (the multiplier isn't 1). */
export function isBoosted(multiplier: number): boolean {
  return multiplier !== 1;
}

/** True when the user has already used up today's completions for a drill. */
export function isAtDailyLimit(
  completionsToday: number,
  limit: number = DRILL_DAILY_LIMIT,
): boolean {
  return completionsToday >= limit;
}

/** Completions left today (never negative). */
export function remainingToday(
  completionsToday: number,
  limit: number = DRILL_DAILY_LIMIT,
): number {
  return Math.max(0, limit - completionsToday);
}
