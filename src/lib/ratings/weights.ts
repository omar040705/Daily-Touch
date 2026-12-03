// Position weights for the overall rating, and the starting-rating nudges per position.
// Source: docs/decisions.md#position-weights and #onboarding--starting-ratings.
import type { CategorySlug, Position } from '@/lib/constants';

type CategoryTable = Record<CategorySlug, number>;

const WINGER: CategoryTable = {
  physical: 0.3,
  mental: 0.15,
  shooting: 0.2,
  defending: 0,
  technical: 0.35,
  goalkeeping: 0,
};
const WING_BACK: CategoryTable = {
  physical: 0.3,
  mental: 0.15,
  shooting: 0.05,
  defending: 0.2,
  technical: 0.3,
  goalkeeping: 0,
};
const FULLBACK: CategoryTable = {
  physical: 0.25,
  mental: 0.15,
  shooting: 0,
  defending: 0.3,
  technical: 0.3,
  goalkeeping: 0,
};

/** Each row adds up to 1. Goalkeeping counts only for goalkeepers. */
export const POSITION_WEIGHTS: Record<Position, CategoryTable> = {
  striker: {
    physical: 0.2,
    mental: 0.2,
    shooting: 0.35,
    defending: 0,
    technical: 0.25,
    goalkeeping: 0,
  },
  left_wing: WINGER,
  right_wing: WINGER,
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
  left_wing_back: WING_BACK,
  left_back: FULLBACK,
  right_wing_back: WING_BACK,
  right_back: FULLBACK,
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

const NO_MODIFIER: CategoryTable = {
  physical: 0,
  mental: 0,
  shooting: 0,
  defending: 0,
  technical: 0,
  goalkeeping: 0,
};

const WINGER_MOD: CategoryTable = {
  ...NO_MODIFIER,
  physical: 2,
  technical: 3,
  shooting: 2,
  defending: -6,
};
const WING_BACK_MOD: CategoryTable = {
  ...NO_MODIFIER,
  physical: 3,
  technical: 2,
  defending: 1,
  shooting: -5,
};
const FULLBACK_MOD: CategoryTable = { ...NO_MODIFIER, physical: 2, defending: 3, shooting: -6 };

/**
 * Points added to (or taken from) every attribute in a category when the starting ratings are
 * set, so each position starts a little stronger where it plays and weaker where it doesn't.
 * Outfield goalkeeping is ignored: those attributes start at a fixed value.
 */
export const POSITION_MODIFIERS: Record<Position, CategoryTable> = {
  striker: { ...NO_MODIFIER, shooting: 4, defending: -8 },
  left_wing: WINGER_MOD,
  right_wing: WINGER_MOD,
  attacking_mid: { ...NO_MODIFIER, technical: 4, mental: 2, defending: -6 },
  central_mid: { ...NO_MODIFIER, mental: 2, technical: 2 },
  defensive_mid: { ...NO_MODIFIER, defending: 4, mental: 2, shooting: -4 },
  left_wing_back: WING_BACK_MOD,
  left_back: FULLBACK_MOD,
  right_wing_back: WING_BACK_MOD,
  right_back: FULLBACK_MOD,
  center_back: { ...NO_MODIFIER, defending: 5, physical: 2, technical: -2, shooting: -8 },
  goalkeeper: { ...NO_MODIFIER, goalkeeping: 4, shooting: -10, defending: -6, technical: -3 },
};
