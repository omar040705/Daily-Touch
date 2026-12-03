import { describe, expect, it } from 'vitest';
import { ATTRIBUTES, CATEGORIES, POSITIONS, type Position } from '@/lib/constants';
import {
  computeCategoryRatings,
  computeOverall,
  computeStartingRatings,
  computeStartingStars,
  levelUp,
  xpToNext,
} from './math';
import { QUESTIONS, questionsFor, type Answers, type Confidence } from './questionnaire';
import type { OnboardingInput } from './types';
import { POSITION_WEIGHTS } from './weights';

const CAT = { physical: 1, mental: 2, shooting: 3, defending: 4, technical: 5, goalkeeping: 6 };

type Cats = Record<keyof typeof CAT, number>;
const cats = (c: Cats) =>
  Object.entries(c).map(([slug, rating]) => ({
    categoryId: CAT[slug as keyof typeof CAT],
    rating,
  }));

/** Starting category ratings, keyed by slug (every attribute in a category starts equal). */
function startingByCategory(input: OnboardingInput): Cats {
  const attrs = computeStartingRatings(input);
  const out = {} as Cats;
  for (const c of CATEGORIES) {
    const ratings = attrs
      .filter((a) => ATTRIBUTES.find((x) => x.id === a.attributeId)!.categoryId === c.id)
      .map((a) => a.rating);
    expect(new Set(ratings).size).toBe(1);
    out[c.slug] = ratings[0];
  }
  return out;
}

const LOWEST = { experience: 'lt1', frequency: '0to1', level: 'recreational' } as const;
const HIGHEST = { experience: '5plus', frequency: '4plus', level: 'academy' } as const;

/** Every question answered with the same confidence. */
const all = (c: Confidence): Answers =>
  Object.fromEntries(QUESTIONS.map((q) => [q.id, c])) as Answers;

const NEUTRAL = { answers: {}, skillMoves: 2, weakFoot: 2 } as const;

const ratingOf = (input: OnboardingInput, slug: string) => {
  const id = ATTRIBUTES.find((a) => a.slug === slug)!.id;
  return computeStartingRatings(input).find((r) => r.attributeId === id)!.rating;
};

describe('xpToNext', () => {
  it.each([
    [1, 30],
    [30, 30],
    [40, 30],
    [55, 75],
    [60, 90],
    [80, 150],
    [88, 174],
    [98, 204],
    [99, 0],
  ])('at %i costs %i', (rating, cost) => {
    expect(xpToNext(rating)).toBe(cost);
  });
});

describe('levelUp', () => {
  it('adds XP without levelling when it is not enough', () => {
    expect(levelUp(60, 10, 20)).toEqual({ rating: 60, xp: 30 });
  });

  it('crosses several levels in one go', () => {
    // 40→41 costs 30, 41→42 costs 33, 42→43 costs 36: 99 spent, 1 left (43→44 costs 39).
    expect(levelUp(40, 0, 100)).toEqual({ rating: 43, xp: 1 });
  });

  it('carries the remainder over', () => {
    // 50 + 50 = 100; 60→61 costs 90, leaving 10 toward 61→62.
    expect(levelUp(60, 50, 50)).toEqual({ rating: 61, xp: 10 });
  });

  it('levels up on an exact amount with nothing left', () => {
    expect(levelUp(60, 0, 90)).toEqual({ rating: 61, xp: 0 });
  });

  it('stops at 99 and throws the rest away', () => {
    expect(levelUp(98, 0, 10_000)).toEqual({ rating: 99, xp: 0 });
    expect(levelUp(99, 0, 500)).toEqual({ rating: 99, xp: 0 });
  });

  it('accepts 0 XP', () => {
    expect(levelUp(55, 12, 0)).toEqual({ rating: 55, xp: 12 });
  });
});

describe('questionnaire', () => {
  it('covers every attribute with exactly one question', () => {
    const covered = QUESTIONS.flatMap((q) => q.attributes);
    expect([...covered].sort()).toEqual(ATTRIBUTES.map((a) => a.slug).sort());
  });

  it('asks goalkeeping questions only to goalkeepers', () => {
    const gk = questionsFor('goalkeeper').map((q) => q.id);
    const st = questionsFor('striker').map((q) => q.id);
    expect(gk).toContain('shot_stopping');
    expect(gk).not.toContain('finishing');
    expect(st).toContain('finishing');
    expect(st).not.toContain('shot_stopping');
  });

  it('only gives goalkeeping attributes to goalkeeper questions', () => {
    const gkSlugs = ATTRIBUTES.filter((a) => a.categoryId === CAT.goalkeeping).map((a) => a.slug);
    for (const q of QUESTIONS) {
      const isGk = q.attributes.some((a) => (gkSlugs as string[]).includes(a));
      expect(isGk).toBe(q.audience === 'goalkeeper');
    }
  });
});

describe('computeStartingRatings', () => {
  it('returns all 40 attributes in id order', () => {
    const result = computeStartingRatings({ position: 'striker', ...LOWEST, ...NEUTRAL });
    expect(result.map((r) => r.attributeId)).toEqual(ATTRIBUTES.map((a) => a.id));
  });

  it('neutral answers, lowest background, striker: base 35 plus the striker modifiers', () => {
    expect(startingByCategory({ position: 'striker', ...LOWEST, ...NEUTRAL })).toEqual({
      physical: 35,
      mental: 35,
      shooting: 39, // +4
      defending: 30, // −8 → 27, raised to the 30 floor
      technical: 35,
      goalkeeping: 30, // outfield
    });
  });

  it("raises only the question's own attributes, more for a more confident answer", () => {
    const at = (c: Confidence) => ({
      position: 'striker' as const,
      ...LOWEST,
      ...NEUTRAL,
      answers: { finishing: c },
    });
    const finishing = ([1, 2, 3, 4, 5] as const).map((c) => ratingOf(at(c), 'finishing'));
    expect(finishing).toEqual([33, 39, 46, 53, 61]); // 35 + bonus + 4
    expect(ratingOf(at(5), 'volleys')).toBe(61);
    expect(ratingOf(at(5), 'long_shots')).toBe(39); // a different question
  });

  it('adds each background bonus', () => {
    // 35 + 3 + 2 + 4 = 44; central mid gets +2 mental, 0 shooting.
    const input = {
      position: 'central_mid',
      experience: '1to3',
      frequency: '2to3',
      level: 'school',
      ...NEUTRAL,
    } as const;
    expect(startingByCategory(input).mental).toBe(46);
    expect(startingByCategory(input).shooting).toBe(44);
  });

  it('lets a standout strength reach the 85 ceiling', () => {
    const input = {
      position: 'center_back',
      ...HIGHEST,
      answers: { ...all(1), reading: 5, tackling: 5 },
      skillMoves: 1,
      weakFoot: 1,
    } as const;
    // 60 + 22 + 5 = 87 → 85
    expect(startingByCategory(input).defending).toBe(85);
  });

  it('keeps attributes within 30–85 and the overall at or below 80, for every input', () => {
    for (const { value: position } of POSITIONS) {
      for (const experience of ['lt1', '1to3', '3to5', '5plus'] as const) {
        for (const frequency of ['0to1', '2to3', '4plus'] as const) {
          for (const level of ['recreational', 'school', 'club', 'academy'] as const) {
            for (const c of [1, 2, 3, 4, 5] as const) {
              const attrs = computeStartingRatings({
                position,
                experience,
                frequency,
                level,
                answers: all(c),
                skillMoves: c,
                weakFoot: c,
              });
              for (const { rating } of attrs) {
                expect(rating).toBeGreaterThanOrEqual(30);
                expect(rating).toBeLessThanOrEqual(85);
              }
              const overall = computeOverall(position, computeCategoryRatings(attrs));
              expect(overall).toBeLessThanOrEqual(80);
            }
          }
        }
      }
    }
  });

  it('caps an all-standout player at an overall of about 80', () => {
    const input = {
      position: 'striker',
      ...HIGHEST,
      answers: all(5),
      skillMoves: 5,
      weakFoot: 5,
    } as const;
    const overall = computeOverall(
      'striker',
      computeCategoryRatings(computeStartingRatings(input)),
    );
    expect(overall).toBeGreaterThanOrEqual(79);
    expect(overall).toBeLessThanOrEqual(80);
  });

  it('starts every outfield player at 30 in goalkeeping, whatever the answers', () => {
    for (const { value: position } of POSITIONS.filter((p) => p.value !== 'goalkeeper')) {
      const input = { position, ...HIGHEST, answers: all(5), skillMoves: 5, weakFoot: 5 } as const;
      expect(startingByCategory(input).goalkeeping).toBe(30);
    }
  });

  it("ignores answers to questions a goalkeeper isn't asked", () => {
    const base = { position: 'goalkeeper', ...LOWEST, ...NEUTRAL } as const;
    expect(ratingOf({ ...base, answers: { finishing: 5 } }, 'finishing')).toBe(
      ratingOf(base, 'finishing'),
    );
  });

  it('scores a goalkeeper on the goalkeeping questions', () => {
    const input = {
      position: 'goalkeeper',
      ...LOWEST,
      ...NEUTRAL,
      answers: { shot_stopping: 5 },
    } as const;
    expect(ratingOf(input, 'diving')).toBe(35 + 22 + 4);
    expect(ratingOf(input, 'handling')).toBe(35 + 4);
  });

  it('nudges strikers toward shooting and center backs toward defending', () => {
    const st = startingByCategory({ position: 'striker', ...HIGHEST, ...NEUTRAL });
    const cb = startingByCategory({ position: 'center_back', ...HIGHEST, ...NEUTRAL });
    expect(st.shooting).toBeGreaterThan(st.defending);
    expect(cb.defending).toBeGreaterThan(cb.shooting);
    expect(st.shooting).toBeGreaterThan(cb.shooting);
    expect(cb.defending).toBeGreaterThan(st.defending);
  });
});

describe('computeStartingStars', () => {
  it('maps confidence to 1–4 stars; 5 stars must be earned', () => {
    expect(computeStartingStars({ skillMoves: 1, weakFoot: 2 })).toEqual({
      skillMoves: 1,
      weakFoot: 2,
    });
    expect(computeStartingStars({ skillMoves: 4, weakFoot: 5 })).toEqual({
      skillMoves: 3,
      weakFoot: 4,
    });
  });
});

describe('computeCategoryRatings', () => {
  it('rounds the mean of each category', () => {
    // Shooting (17–21): 50, 51, 51, 51, 51 → 50.8 → 51. Defending (22–26): 50, 50, 50, 50, 52 → 50.4 → 50.
    const attrs = [
      { attributeId: 17, rating: 50 },
      ...[18, 19, 20, 21].map((id) => ({ attributeId: id, rating: 51 })),
      ...[22, 23, 24, 25].map((id) => ({ attributeId: id, rating: 50 })),
      { attributeId: 26, rating: 52 },
    ];
    expect(computeCategoryRatings(attrs)).toEqual([
      { categoryId: 3, rating: 51 },
      { categoryId: 4, rating: 50 },
    ]);
  });

  it('rounds .5 up', () => {
    // Physical has 8 attributes: four at 60, four at 61 → 60.5 → 61.
    const attrs = [1, 2, 3, 4, 5, 6, 7, 8].map((id) => ({
      attributeId: id,
      rating: id <= 4 ? 60 : 61,
    }));
    expect(computeCategoryRatings(attrs)).toEqual([{ categoryId: 1, rating: 61 }]);
  });

  it('returns all six categories for a full set of 40', () => {
    const attrs = ATTRIBUTES.map((a) => ({ attributeId: a.id, rating: a.categoryId * 10 }));
    expect(computeCategoryRatings(attrs)).toEqual(
      CATEGORIES.map((c) => ({ categoryId: c.id, rating: c.id * 10 })),
    );
  });

  it('throws on an unknown attribute id', () => {
    expect(() => computeCategoryRatings([{ attributeId: 41, rating: 50 }])).toThrow();
  });
});

describe('POSITION_WEIGHTS', () => {
  it.each(POSITIONS.map((p) => p.value))('%s adds up to 1', (position) => {
    const total = Object.values(POSITION_WEIGHTS[position]).reduce((a, b) => a + b, 0);
    expect(Math.abs(total - 1)).toBeLessThanOrEqual(1e-9);
  });

  it('gives goalkeeping a weight only to goalkeepers', () => {
    for (const { value } of POSITIONS) {
      expect(POSITION_WEIGHTS[value].goalkeeping > 0).toBe(value === 'goalkeeper');
    }
  });
});

describe('computeOverall', () => {
  const base: Cats = {
    physical: 60,
    mental: 70,
    shooting: 80,
    defending: 10,
    technical: 50,
    goalkeeping: 5,
  };

  it('matches a hand-worked example', () => {
    // Striker: .20×60 + .20×70 + .35×80 + .25×50 = 12 + 14 + 28 + 12.5 = 66.5 → 67.
    expect(computeOverall('striker', cats(base))).toBe(67);
    // Center back: .25×60 + .20×70 + .45×10 + .10×50 = 15 + 14 + 4.5 + 5 = 38.5 → 39.
    expect(computeOverall('center_back', cats(base))).toBe(39);
  });

  it("ignores an outfield player's Goalkeeping", () => {
    for (const { value } of POSITIONS.filter((p) => p.value !== 'goalkeeper')) {
      expect(computeOverall(value, cats({ ...base, goalkeeping: 99 }))).toBe(
        computeOverall(value, cats({ ...base, goalkeeping: 1 })),
      );
    }
  });

  it("ignores a striker's Defending", () => {
    expect(computeOverall('striker', cats({ ...base, defending: 99 }))).toBe(
      computeOverall('striker', cats({ ...base, defending: 1 })),
    );
  });

  it('rates a defensive profile higher as a center back than as a striker', () => {
    const defender: Cats = {
      physical: 60,
      mental: 60,
      shooting: 30,
      defending: 85,
      technical: 55,
      goalkeeping: 30,
    };
    expect(computeOverall('center_back', cats(defender))).toBeGreaterThan(
      computeOverall('striker', cats(defender)),
    );
  });

  it("follows a goalkeeper's Goalkeeping rating", () => {
    const low = computeOverall('goalkeeper', cats({ ...base, goalkeeping: 40 }));
    const high = computeOverall('goalkeeper', cats({ ...base, goalkeeping: 80 }));
    // 40 points × .60 = 24.
    expect(high - low).toBe(24);
  });

  it('clamps to 1–99', () => {
    const all = (n: number): Cats => ({
      physical: n,
      mental: n,
      shooting: n,
      defending: n,
      technical: n,
      goalkeeping: n,
    });
    expect(computeOverall('left_wing', cats(all(99)))).toBe(99);
    expect(computeOverall('left_wing', cats(all(1)))).toBe(1);
    expect(computeOverall('left_wing', cats(all(0)))).toBe(1);
  });

  it('throws when a weighted category is missing', () => {
    expect(() => computeOverall('striker', [{ categoryId: 1, rating: 50 }])).toThrow();
  });

  it('works for every position with the starting ratings', () => {
    for (const { value } of POSITIONS) {
      const attrs = computeStartingRatings({ position: value as Position, ...LOWEST, ...NEUTRAL });
      const overall = computeOverall(value, computeCategoryRatings(attrs));
      expect(overall).toBeGreaterThanOrEqual(1);
      expect(overall).toBeLessThanOrEqual(99);
    }
  });
});
