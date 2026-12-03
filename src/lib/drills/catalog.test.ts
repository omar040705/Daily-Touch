import { describe, expect, it } from 'vitest';
import { DRILLS } from '@/db/seed/drills';
import { ATTRIBUTES } from '@/lib/constants';
import { DRILL_DIFFICULTIES } from './rules';

describe('drill catalog (src/db/seed/drills.ts)', () => {
  it('has at least 80 drills', () => {
    expect(DRILLS.length).toBeGreaterThanOrEqual(80);
  });

  it('has at least 2 drills for every one of the 40 attributes', () => {
    for (const a of ATTRIBUTES) {
      const n = DRILLS.filter((d) => d.attributeSlug === a.slug).length;
      expect(n, `${a.slug} has ${n} drills`).toBeGreaterThanOrEqual(2);
    }
  });

  it('only uses known attribute slugs', () => {
    const slugs = new Set<string>(ATTRIBUTES.map((a) => a.slug));
    for (const d of DRILLS) expect(slugs.has(d.attributeSlug), d.name).toBe(true);
  });

  it('has unique names (the seed upserts by name)', () => {
    const names = DRILLS.map((d) => d.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('uses the easy/medium/hard points and coins from decisions.md', () => {
    const tiers = Object.values(DRILL_DIFFICULTIES).map((t) => `${t.points}/${t.coinReward}`);
    for (const d of DRILLS) expect(tiers, d.name).toContain(`${d.points}/${d.coinReward}`);
  });

  it('gives every drill a real description with a completion condition', () => {
    for (const d of DRILLS) {
      expect(d.description.length, d.name).toBeGreaterThan(80);
      expect(d.description, d.name).toMatch(/Complete (when|after)/);
    }
  });
});
