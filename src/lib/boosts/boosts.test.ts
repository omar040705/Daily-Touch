import { describe, expect, it } from 'vitest';
import { BOOST_MULTIPLIER } from '@/lib/constants';
import { addDays } from '@/lib/dates';
import { computeBoosts, multiplierFor, type ActiveBoost, type BoostMatch } from './index';
import { BOOST_RULES, boostCategoryFor } from './rules';

const D = '2026-12-02';
let nextId = 0;

/** A match with no stats on day D, overridden as needed. */
function match(overrides: Partial<BoostMatch> = {}): BoostMatch {
  nextId += 1;
  return {
    id: `m${nextId}`,
    playedOn: D,
    minutesPlayed: 0,
    goals: 0,
    assists: 0,
    shotsOnTarget: 0,
    dribblesCompleted: 0,
    passesCompleted: 0,
    tacklesWon: 0,
    saves: 0,
    cleanSheet: false,
    ...overrides,
  };
}

describe('BOOST_RULES', () => {
  it('lists the categories in the priority order from decisions.md', () => {
    expect(BOOST_RULES.map((r) => r.categorySlug)).toEqual([
      'goalkeeping',
      'mental',
      'shooting',
      'defending',
      'technical',
      'physical',
    ]);
  });
});

describe('boostCategoryFor: each threshold, just under and at the limit', () => {
  const cases: [string, Partial<BoostMatch>, Partial<BoostMatch>, string][] = [
    ['saves', { saves: 2 }, { saves: 3 }, 'goalkeeping'],
    [
      'clean sheet minutes',
      { cleanSheet: true, minutesPlayed: 59 },
      { cleanSheet: true, minutesPlayed: 60 },
      'goalkeeping',
    ],
    ['goals + assists', { goals: 1, assists: 0 }, { goals: 1, assists: 1 }, 'mental'],
    ['goals', { goals: 0 }, { goals: 1 }, 'shooting'],
    ['shots on target', { shotsOnTarget: 2 }, { shotsOnTarget: 3 }, 'shooting'],
    ['tackles won', { tacklesWon: 2 }, { tacklesWon: 3 }, 'defending'],
    ['assists', { assists: 0 }, { assists: 1 }, 'technical'],
    ['passes completed', { passesCompleted: 19 }, { passesCompleted: 20 }, 'technical'],
    ['dribbles completed', { dribblesCompleted: 2 }, { dribblesCompleted: 3 }, 'technical'],
    ['minutes played', { minutesPlayed: 59 }, { minutesPlayed: 60 }, 'physical'],
  ];

  it.each(cases)('%s', (_name, under, at, category) => {
    expect(boostCategoryFor(match(under))).not.toBe(category);
    expect(boostCategoryFor(match(at))).toBe(category);
  });

  it('gives goalkeeping from saves alone, whatever the minutes', () => {
    expect(boostCategoryFor(match({ saves: 3, minutesPlayed: 10 }))).toBe('goalkeeping');
  });

  it('ignores a clean sheet with fewer than 60 minutes', () => {
    expect(boostCategoryFor(match({ cleanSheet: true, minutesPlayed: 30 }))).toBeNull();
    expect(boostCategoryFor(match({ cleanSheet: true, minutesPlayed: 90 }))).toBe('goalkeeping');
  });

  it('gives no boost when no rule matches', () => {
    expect(boostCategoryFor(match())).toBeNull();
    expect(boostCategoryFor(match({ minutesPlayed: 20 }))).toBeNull();
  });
});

describe('boostCategoryFor: priority (examples from decisions.md)', () => {
  it('2 goals → Mental (not Shooting)', () => {
    expect(boostCategoryFor(match({ goals: 2, minutesPlayed: 90 }))).toBe('mental');
  });
  it('1 goal + 25 passes → Shooting', () => {
    expect(boostCategoryFor(match({ goals: 1, passesCompleted: 25 }))).toBe('shooting');
  });
  it('4 tackles + 30 passes → Defending', () => {
    expect(boostCategoryFor(match({ tacklesWon: 4, passesCompleted: 30 }))).toBe('defending');
  });
  it('90 minutes and nothing else → Physical', () => {
    expect(boostCategoryFor(match({ minutesPlayed: 90 }))).toBe('physical');
  });
  it('20 minutes, no stats → no boost', () => {
    expect(boostCategoryFor(match({ minutesPlayed: 20 }))).toBeNull();
  });
  it('a match meeting every rule gives only Goalkeeping', () => {
    const everything = match({
      minutesPlayed: 90,
      goals: 3,
      assists: 2,
      shotsOnTarget: 5,
      dribblesCompleted: 5,
      passesCompleted: 50,
      tacklesWon: 5,
      saves: 4,
      cleanSheet: true,
    });
    expect(boostCategoryFor(everything)).toBe('goalkeeping');
    expect(computeBoosts([everything], D).map((b) => b.categorySlug)).toEqual(['goalkeeping']);
  });
  it('1 goal + 1 assist → Mental, not Shooting or Technical', () => {
    expect(boostCategoryFor(match({ goals: 1, assists: 1 }))).toBe('mental');
  });
});

describe('computeBoosts: window', () => {
  const scoring = (playedOn: string) => match({ playedOn, goals: 1 });

  it('is active on day D and D+7, with expiresOn = D+7', () => {
    const m = scoring(D);
    const expected: ActiveBoost[] = [
      {
        categoryId: 3,
        categorySlug: 'shooting',
        multiplier: BOOST_MULTIPLIER,
        sourceMatchId: m.id,
        expiresOn: addDays(D, 7),
      },
    ];
    expect(computeBoosts([m], D)).toEqual(expected);
    expect(computeBoosts([m], addDays(D, 7))).toEqual(expected);
  });

  it('is inactive on D+8', () => {
    expect(computeBoosts([scoring(D)], addDays(D, 8))).toEqual([]);
  });

  it('ignores a match in the future', () => {
    expect(computeBoosts([scoring(addDays(D, 1))], D)).toEqual([]);
  });

  it('handles month and year boundaries', () => {
    const [b] = computeBoosts([scoring('2026-12-28')], '2027-01-04');
    expect(b.expiresOn).toBe('2027-01-04');
  });
});

describe('computeBoosts: several matches', () => {
  it("doesn't stack: two scoring matches give one Shooting boost with the later expiry", () => {
    const older = match({ playedOn: addDays(D, -3), goals: 1 });
    const newer = match({ playedOn: addDays(D, -1), shotsOnTarget: 4 });
    for (const input of [
      [older, newer],
      [newer, older],
    ]) {
      const boosts = computeBoosts(input, D);
      expect(boosts).toHaveLength(1);
      expect(boosts[0]).toMatchObject({
        categorySlug: 'shooting',
        multiplier: BOOST_MULTIPLIER,
        sourceMatchId: newer.id,
        expiresOn: addDays(D, 6),
      });
    }
  });

  it('two matches with different categories give two boosts, sorted by category id', () => {
    const gk = match({ playedOn: addDays(D, -2), saves: 5 });
    const run = match({ playedOn: addDays(D, -1), minutesPlayed: 90 });
    const boosts = computeBoosts([gk, run], D);
    expect(boosts.map((b) => [b.categoryId, b.categorySlug, b.sourceMatchId])).toEqual([
      [1, 'physical', run.id],
      [6, 'goalkeeping', gk.id],
    ]);
  });

  it('on a tie in expiry, keeps the later match in the input', () => {
    const a = match({ goals: 1 });
    const b = match({ shotsOnTarget: 3 });
    expect(computeBoosts([a, b], D)[0].sourceMatchId).toBe(b.id);
  });

  it('skips matches that give no boost', () => {
    expect(computeBoosts([match({ minutesPlayed: 20 })], D)).toEqual([]);
    expect(computeBoosts([], D)).toEqual([]);
  });
});

describe('multiplierFor', () => {
  const boosts = computeBoosts([match({ goals: 1 })], D);

  it('gives the boost multiplier for a boosted category', () => {
    expect(multiplierFor(boosts, 3)).toBe(1.5);
  });

  it('gives 1 for any other category, or with no boosts', () => {
    expect(multiplierFor(boosts, 1)).toBe(1);
    expect(multiplierFor([], 3)).toBe(1);
  });
});
