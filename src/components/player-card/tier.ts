import { POSITIONS, type Position } from '@/lib/constants';

// Card colour tiers by overall (docs/tickets/T3-profile-card.md). Used only without a frame.
export type CardTier = 'bronze' | 'silver' | 'gold';

export function cardTier(overall: number): CardTier {
  if (overall >= 75) return 'gold';
  if (overall >= 65) return 'silver';
  return 'bronze';
}

/** Short position labels for the card corner (ST, LW, CDM, …). */
export const POSITION_SHORT = Object.fromEntries(
  POSITIONS.map((p) => [p.value, p.short]),
) as Record<Position, (typeof POSITIONS)[number]['short']>;
