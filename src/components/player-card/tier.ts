// Card colour tiers by overall (docs/tickets/T3-profile-card.md). Used only without a frame.
export type CardTier = 'bronze' | 'silver' | 'gold';

export function cardTier(overall: number): CardTier {
  if (overall >= 75) return 'gold';
  if (overall >= 65) return 'silver';
  return 'bronze';
}

/** Short position labels for the card corner. */
export const POSITION_SHORT = {
  striker: 'ST',
  winger: 'WG',
  attacking_mid: 'CAM',
  central_mid: 'CM',
  defensive_mid: 'CDM',
  fullback: 'FB',
  center_back: 'CB',
  goalkeeper: 'GK',
} as const;
