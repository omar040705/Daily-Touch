// <PlayerCard>. The props type and export are a contract (docs/tickets/T0-scaffolding.md#6).
// PLACEHOLDER: T3 builds the real card.
import type { JSX } from 'react';
import type { CategorySlug, Position } from '@/lib/constants';

export type PlayerCardProps = {
  username: string;
  position: Position;
  overall: number;
  photoUrl: string | null;
  categories: { slug: CategorySlug; name: string; rating: number }[];
  frameUrl: string | null; // equipped cosmetic asset URL; null = default card
  size?: 'sm' | 'md' | 'lg';
};

export function PlayerCard(props: PlayerCardProps): JSX.Element {
  const { username, position, overall, photoUrl, categories, frameUrl, size = 'md' } = props;
  return (
    <div className="rounded-lg border p-4 text-sm" data-size={size}>
      <div className="font-semibold">
        {overall} · {position} · {username}
      </div>
      <ul>
        {categories.map((c) => (
          <li key={c.slug}>
            {c.name}: {c.rating}
          </li>
        ))}
      </ul>
      <div className="text-muted-foreground">
        photo: {photoUrl ?? 'none'} · frame: {frameUrl ?? 'default'}
      </div>
    </div>
  );
}
