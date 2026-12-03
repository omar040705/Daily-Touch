// Skill moves and weak foot (1–5 stars). Pure rules, safe for client code.
// Rules: docs/decisions.md#star-ratings.
import { ATTRIBUTES, MAX_STARS, type AttributeSlug } from '@/lib/constants';

export type StarKind = 'skillMoves' | 'weakFoot';

/** The attributes each star rating is earned with. Their average has to reach the next target. */
export const STAR_KINDS: Record<StarKind, { label: string; attributes: readonly AttributeSlug[] }> =
  {
    skillMoves: {
      label: 'Skill Moves',
      attributes: ['dribbling', 'ball_control', 'agility', 'balance'],
    },
    weakFoot: {
      label: 'Weak Foot',
      attributes: ['short_passing', 'long_passing', 'finishing', 'shot_power', 'crossing'],
    },
  };

/** What it takes to reach each star: an attribute average and a coin cost. */
export const STAR_UPGRADES: Record<number, { minAverage: number; cost: number }> = {
  2: { minAverage: 50, cost: 100 },
  3: { minAverage: 60, cost: 250 },
  4: { minAverage: 70, cost: 500 },
  5: { minAverage: 80, cost: 1000 },
};

export type StarProgress = {
  kind: StarKind;
  label: string;
  stars: number;
  attributes: { slug: AttributeSlug; name: string; rating: number }[];
  /** Rounded down, so it never shows a target as met when it isn't. */
  average: number;
  /** null at 5 stars. */
  next: { stars: number; minAverage: number; cost: number } | null;
  /** The attribute target is met (coins are checked when upgrading). */
  unlocked: boolean;
};

/** Progress toward the next star, from the user's current stars and attribute ratings. */
export function starProgress(
  kind: StarKind,
  stars: number,
  ratingsBySlug: ReadonlyMap<string, number>,
): StarProgress {
  const { label, attributes: slugs } = STAR_KINDS[kind];
  const attributes = slugs.map((slug) => ({
    slug,
    name: ATTRIBUTES.find((a) => a.slug === slug)!.name,
    rating: ratingsBySlug.get(slug) ?? 1,
  }));
  const average = Math.floor(attributes.reduce((sum, a) => sum + a.rating, 0) / attributes.length);
  const upgrade = stars < MAX_STARS ? STAR_UPGRADES[stars + 1] : undefined;
  const next = upgrade ? { stars: stars + 1, ...upgrade } : null;
  return {
    kind,
    label,
    stars,
    attributes,
    average,
    next,
    unlocked: next !== null && average >= next.minAverage,
  };
}

/** The attribute ids a star rating depends on. */
export function starAttributeIds(kind: StarKind): number[] {
  return STAR_KINDS[kind].attributes.map((slug) => ATTRIBUTES.find((a) => a.slug === slug)!.id);
}
