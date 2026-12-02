// Position weights for the overall rating. Source: docs/decisions.md#position-weights.
// Each row adds up to 1. Goalkeeping counts only for goalkeepers.
import type { CategorySlug, Position } from '@/lib/constants';

export const POSITION_WEIGHTS: Record<Position, Record<CategorySlug, number>> = {
  striker: {
    physical: 0.2,
    mental: 0.2,
    shooting: 0.35,
    defending: 0,
    technical: 0.25,
    goalkeeping: 0,
  },
  winger: {
    physical: 0.3,
    mental: 0.15,
    shooting: 0.2,
    defending: 0,
    technical: 0.35,
    goalkeeping: 0,
  },
  attacking_mid: {
    physical: 0.1,
    mental: 0.3,
    shooting: 0.2,
    defending: 0,
    technical: 0.4,
    goalkeeping: 0,
  },
  central_mid: {
    physical: 0.15,
    mental: 0.3,
    shooting: 0.05,
    defending: 0.15,
    technical: 0.35,
    goalkeeping: 0,
  },
  defensive_mid: {
    physical: 0.2,
    mental: 0.25,
    shooting: 0,
    defending: 0.35,
    technical: 0.2,
    goalkeeping: 0,
  },
  fullback: {
    physical: 0.25,
    mental: 0.15,
    shooting: 0,
    defending: 0.3,
    technical: 0.3,
    goalkeeping: 0,
  },
  center_back: {
    physical: 0.25,
    mental: 0.2,
    shooting: 0,
    defending: 0.45,
    technical: 0.1,
    goalkeeping: 0,
  },
  goalkeeper: {
    physical: 0.1,
    mental: 0.2,
    shooting: 0,
    defending: 0,
    technical: 0.1,
    goalkeeping: 0.6,
  },
};
