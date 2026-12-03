// Pure shaping of rating rows into the API DTOs (no DB), so it can be unit-tested.
import { ATTRIBUTES, CATEGORIES, type CategorySlug } from '@/lib/constants';
import { xpToNext } from '@/lib/ratings/math';

export type CategoryRating = { id: number; slug: CategorySlug; name: string; rating: number };

export type AttributeStat = {
  id: number;
  slug: string;
  name: string;
  rating: number;
  xp: number;
  xpToNext: number;
};

export type AttributeStats = {
  categories: Array<CategoryRating & { attributes: AttributeStat[] }>;
};

/** The user's category ratings in category id order. Categories without a row are left out. */
export function toCategoryRatings(
  rows: { categoryId: number; rating: number }[],
): CategoryRating[] {
  const byId = new Map(rows.map((r) => [r.categoryId, r.rating]));
  return CATEGORIES.filter((c) => byId.has(c.id)).map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    rating: byId.get(c.id)!,
  }));
}

/** Groups the user's attributes under their categories, both in id order. */
export function toAttributeStats(
  categoryRows: { categoryId: number; rating: number }[],
  attributeRows: { attributeId: number; rating: number; xp: number }[],
): AttributeStats {
  const attrById = new Map(attributeRows.map((r) => [r.attributeId, r]));
  return {
    categories: toCategoryRatings(categoryRows).map((category) => ({
      ...category,
      attributes: ATTRIBUTES.filter((a) => a.categoryId === category.id && attrById.has(a.id)).map(
        (a) => {
          const { rating, xp } = attrById.get(a.id)!;
          return { id: a.id, slug: a.slug, name: a.name, rating, xp, xpToNext: xpToNext(rating) };
        },
      ),
    })),
  };
}
