import { describe, expect, it } from 'vitest';
import { starAttributeIds, starProgress } from './rules';

const ratings = (entries: Record<string, number>) => new Map(Object.entries(entries));

describe('starProgress', () => {
  const skill = { dribbling: 60, ball_control: 60, agility: 61, balance: 60 }; // avg 60.25

  it('shows the next star, its target and cost', () => {
    const p = starProgress('skillMoves', 2, ratings(skill));
    expect(p.average).toBe(60);
    expect(p.next).toEqual({ stars: 3, minAverage: 60, cost: 250 });
    expect(p.unlocked).toBe(true);
  });

  it('stays locked until the rounded-down average reaches the target', () => {
    const p = starProgress('skillMoves', 2, ratings({ ...skill, agility: 59 })); // 59.75
    expect(p.average).toBe(59);
    expect(p.unlocked).toBe(false);
  });

  it('has no next star at 5', () => {
    const p = starProgress('weakFoot', 5, ratings({}));
    expect(p.next).toBeNull();
    expect(p.unlocked).toBe(false);
  });

  it('lists the attributes it depends on', () => {
    expect(starProgress('weakFoot', 1, ratings({})).attributes.map((a) => a.slug)).toEqual([
      'short_passing',
      'long_passing',
      'finishing',
      'shot_power',
      'crossing',
    ]);
    expect(starAttributeIds('skillMoves')).toEqual([28, 27, 6, 7]);
  });
});
