import { describe, expect, it } from 'vitest';
import { cardTier } from '@/components/player-card/tier';
import { ATTRIBUTES, AVATAR_MAX_BYTES, CATEGORIES } from '@/lib/constants';
import { toCardStats } from './card-stats';
import { PHOTO_ERRORS, avatarPath, checkPhoto, crestPath, sniffImageType } from './photo';
import { toAttributeStats, toCategoryRatings } from './stats';

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0]);
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const WEBP = new Uint8Array([0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50]);
const GIF = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);

describe('sniffImageType', () => {
  it('recognises jpeg, png and webp', () => {
    expect(sniffImageType(JPEG)).toBe('image/jpeg');
    expect(sniffImageType(PNG)).toBe('image/png');
    expect(sniffImageType(WEBP)).toBe('image/webp');
  });
  it('rejects gif, other RIFF files and short input', () => {
    expect(sniffImageType(GIF)).toBeNull();
    expect(
      sniffImageType(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x41, 0x56, 0x49, 0x20])),
    ).toBeNull();
    expect(sniffImageType(new Uint8Array([0xff]))).toBeNull();
  });
});

describe('checkPhoto', () => {
  it('accepts each allowed type up to the size limit', () => {
    expect(checkPhoto({ type: 'image/jpeg', size: AVATAR_MAX_BYTES }, JPEG)).toEqual({
      ok: true,
      mimeType: 'image/jpeg',
      ext: 'jpg',
    });
    expect(checkPhoto({ type: 'image/png', size: 10 }, PNG)).toMatchObject({ ext: 'png' });
    expect(checkPhoto({ type: 'image/webp', size: 10 }, WEBP)).toMatchObject({ ext: 'webp' });
  });
  it('rejects a file over 2 MB', () => {
    expect(checkPhoto({ type: 'image/png', size: 3 * 1024 * 1024 })).toEqual({
      ok: false,
      message: PHOTO_ERRORS.size,
    });
    expect(checkPhoto({ type: 'image/png', size: AVATAR_MAX_BYTES + 1 })).toMatchObject({
      ok: false,
    });
  });
  it('rejects gif and other types', () => {
    expect(checkPhoto({ type: 'image/gif', size: 10 })).toEqual({
      ok: false,
      message: PHOTO_ERRORS.type,
    });
    expect(checkPhoto({ type: 'image/svg+xml', size: 10 })).toMatchObject({ ok: false });
    expect(checkPhoto({ type: 'toString', size: 10 })).toMatchObject({ ok: false });
  });
  it('rejects content that does not match the declared type', () => {
    expect(checkPhoto({ type: 'image/png', size: 10 }, GIF)).toEqual({
      ok: false,
      message: PHOTO_ERRORS.type,
    });
    expect(checkPhoto({ type: 'image/png', size: 10 }, JPEG)).toMatchObject({ ok: false });
  });
  it('rejects an empty file as missing', () => {
    expect(checkPhoto({ type: 'image/png', size: 0 })).toEqual({
      ok: false,
      message: PHOTO_ERRORS.missing,
    });
  });
});

describe('avatarPath', () => {
  it('is {userId}/avatar.{ext}', () => {
    expect(avatarPath('abc', 'webp')).toBe('abc/avatar.webp');
  });
});

describe('toCategoryRatings', () => {
  it('orders by category id and adds slug and name', () => {
    const rows = [
      { categoryId: 3, rating: 70 },
      { categoryId: 1, rating: 60 },
    ];
    expect(toCategoryRatings(rows)).toEqual([
      { id: 1, slug: 'physical', name: 'Physical', rating: 60 },
      { id: 3, slug: 'shooting', name: 'Shooting', rating: 70 },
    ]);
  });
});

describe('toAttributeStats', () => {
  const categoryRows = CATEGORIES.map((c) => ({ categoryId: c.id, rating: 60 }));
  const attributeRows = ATTRIBUTES.map((a) => ({ attributeId: a.id, rating: 60, xp: 45 }));

  it('lists all 40 attributes under their own categories', () => {
    const { categories } = toAttributeStats(categoryRows, attributeRows);
    expect(categories.map((c) => c.slug)).toEqual(CATEGORIES.map((c) => c.slug));
    expect(categories.flatMap((c) => c.attributes)).toHaveLength(40);
    for (const category of categories) {
      const expected = ATTRIBUTES.filter((a) => a.categoryId === category.id).map((a) => a.slug);
      expect(category.attributes.map((a) => a.slug)).toEqual(expected);
    }
  });

  it('adds xpToNext from the rating, and 0 at 99', () => {
    const { categories } = toAttributeStats(categoryRows, [
      { attributeId: 1, rating: 60, xp: 45 },
      { attributeId: 2, rating: 99, xp: 0 },
      { attributeId: 3, rating: 35, xp: 10 },
    ]);
    expect(categories[0].attributes).toEqual([
      { id: 1, slug: 'sprint_speed', name: 'Sprint Speed', rating: 60, xp: 45, xpToNext: 90 },
      { id: 2, slug: 'acceleration', name: 'Acceleration', rating: 99, xp: 0, xpToNext: 0 },
      { id: 3, slug: 'strength', name: 'Strength', rating: 35, xp: 10, xpToNext: 30 },
    ]);
  });
});

describe('cardTier', () => {
  it('is bronze below 65, silver 65–74, gold from 75', () => {
    expect(cardTier(1)).toBe('bronze');
    expect(cardTier(64)).toBe('bronze');
    expect(cardTier(65)).toBe('silver');
    expect(cardTier(74)).toBe('silver');
    expect(cardTier(75)).toBe('gold');
    expect(cardTier(99)).toBe('gold');
  });
});

describe('toCardStats', () => {
  const categoryRows = CATEGORIES.map((c) => ({ categoryId: c.id, rating: c.id * 10 }));
  const attributeRows = ATTRIBUTES.map((a) => ({ attributeId: a.id, rating: a.id + 40, xp: 0 }));
  const stats = toAttributeStats(categoryRows, attributeRows);

  it('shows Pace (mean of sprint speed and acceleration) instead of GK for outfield players', () => {
    const card = toCardStats('striker', stats);
    expect(card.map((s) => s.label)).toEqual(['PAC', 'SHO', 'TEC', 'MEN', 'DEF', 'PHY']);
    // Sprint speed 41, acceleration 42 → 41.5 → 42.
    expect(card[0]).toEqual({ key: 'pace', label: 'PAC', name: 'Pace', rating: 42 });
    expect(card.find((s) => s.key === 'shooting')?.rating).toBe(30);
  });

  it('shows the six goalkeeping attributes for goalkeepers', () => {
    const card = toCardStats('goalkeeper', stats);
    expect(card.map((s) => s.label)).toEqual(['DIV', 'HAN', 'DIS', 'REF', 'RUS', 'AER']);
    expect(card[0]).toEqual({ key: 'diving', label: 'DIV', name: 'Diving', rating: 75 });
  });
});

describe('crestPath', () => {
  it('is {userId}/crest.{ext}', () => {
    expect(crestPath('abc', 'png')).toBe('abc/crest.png');
  });
});
