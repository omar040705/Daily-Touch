// The six numbers on the player card (docs/decisions.md#the-player-card). Pure, client-safe.
//
// Outfield players see five categories plus Pace (the mean of Sprint Speed and Acceleration) in
// place of Goalkeeping. Goalkeepers see their six goalkeeping attributes instead of categories.
import type { AttributeSlug, CategorySlug, Position } from '@/lib/constants';
import type { AttributeStats } from './stats';

export type CardStat = { key: string; label: string; name: string; rating: number };

/** What <PlayerCard> needs apart from the frame and size. */
export type PlayerCardData = {
  username: string;
  position: Position;
  overall: number;
  photoUrl: string | null;
  crestUrl: string | null;
  skillMoves: number;
  weakFoot: number;
  stats: CardStat[];
};

/** Left column first, then right column, three each. */
const OUTFIELD: ({ category: CategorySlug; label: string } | 'pace')[] = [
  'pace',
  { category: 'shooting', label: 'SHO' },
  { category: 'technical', label: 'TEC' },
  { category: 'mental', label: 'MEN' },
  { category: 'defending', label: 'DEF' },
  { category: 'physical', label: 'PHY' },
];

const GOALKEEPER: { attribute: AttributeSlug; label: string }[] = [
  { attribute: 'diving', label: 'DIV' },
  { attribute: 'handling', label: 'HAN' },
  { attribute: 'distribution', label: 'DIS' },
  { attribute: 'reflexes', label: 'REF' },
  { attribute: 'rush_out', label: 'RUS' },
  { attribute: 'aerial_reach', label: 'AER' },
];

export const PACE_ATTRIBUTES: AttributeSlug[] = ['sprint_speed', 'acceleration'];

/** The card's six stats for this position, from the user's categories and attributes. */
export function toCardStats(position: Position, stats: AttributeStats): CardStat[] {
  const attributes = new Map(
    stats.categories.flatMap((c) => c.attributes.map((a) => [a.slug, a] as const)),
  );
  const rating = (slug: AttributeSlug) => attributes.get(slug)?.rating ?? 1;

  if (position === 'goalkeeper') {
    return GOALKEEPER.map(({ attribute, label }) => ({
      key: attribute,
      label,
      name: attributes.get(attribute)?.name ?? attribute,
      rating: rating(attribute),
    }));
  }

  return OUTFIELD.map((entry) => {
    if (entry === 'pace') {
      const total = PACE_ATTRIBUTES.reduce((sum, slug) => sum + rating(slug), 0);
      return { key: 'pace', label: 'PAC', name: 'Pace', rating: Math.round(total / 2) };
    }
    const category = stats.categories.find((c) => c.slug === entry.category);
    return {
      key: entry.category,
      label: entry.label,
      name: category?.name ?? entry.category,
      rating: category?.rating ?? 1,
    };
  });
}
