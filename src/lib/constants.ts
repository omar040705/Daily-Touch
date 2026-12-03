// Shared game constants. This file is a contract (see docs/conventions.md#file-ownership).
// Values come from docs/decisions.md; change them there first.

export const CATEGORIES = [
  { id: 1, slug: 'physical', name: 'Physical', label: 'PHY' },
  { id: 2, slug: 'mental', name: 'Mental', label: 'MEN' },
  { id: 3, slug: 'shooting', name: 'Shooting', label: 'SHO' },
  { id: 4, slug: 'defending', name: 'Defending', label: 'DEF' },
  { id: 5, slug: 'technical', name: 'Technical', label: 'TEC' },
  { id: 6, slug: 'goalkeeping', name: 'Goalkeeping', label: 'GK' },
] as const;

export const ATTRIBUTES = [
  // Physical
  { id: 1, categoryId: 1, slug: 'sprint_speed', name: 'Sprint Speed' },
  { id: 2, categoryId: 1, slug: 'acceleration', name: 'Acceleration' },
  { id: 3, categoryId: 1, slug: 'strength', name: 'Strength' },
  { id: 4, categoryId: 1, slug: 'stamina', name: 'Stamina' },
  { id: 5, categoryId: 1, slug: 'jumping', name: 'Jumping' },
  { id: 6, categoryId: 1, slug: 'agility', name: 'Agility' },
  { id: 7, categoryId: 1, slug: 'balance', name: 'Balance' },
  { id: 8, categoryId: 1, slug: 'work_rate', name: 'Work Rate' },
  // Mental
  { id: 9, categoryId: 2, slug: 'composure', name: 'Composure' },
  { id: 10, categoryId: 2, slug: 'concentration', name: 'Concentration' },
  { id: 11, categoryId: 2, slug: 'decision_making', name: 'Decision Making' },
  { id: 12, categoryId: 2, slug: 'positioning', name: 'Positioning' },
  { id: 13, categoryId: 2, slug: 'tenacity', name: 'Tenacity' },
  { id: 14, categoryId: 2, slug: 'vision', name: 'Vision' },
  { id: 15, categoryId: 2, slug: 'reactions', name: 'Reactions' },
  { id: 16, categoryId: 2, slug: 'offensive_awareness', name: 'Offensive Awareness' },
  // Shooting
  { id: 17, categoryId: 3, slug: 'finishing', name: 'Finishing' },
  { id: 18, categoryId: 3, slug: 'long_shots', name: 'Long Shots' },
  { id: 19, categoryId: 3, slug: 'volleys', name: 'Volleys' },
  { id: 20, categoryId: 3, slug: 'penalties', name: 'Penalties' },
  { id: 21, categoryId: 3, slug: 'shot_power', name: 'Shot Power' },
  // Defending
  { id: 22, categoryId: 4, slug: 'slide_tackling', name: 'Slide Tackling' },
  { id: 23, categoryId: 4, slug: 'stand_tackling', name: 'Stand Tackling' },
  { id: 24, categoryId: 4, slug: 'interceptions', name: 'Interceptions' },
  { id: 25, categoryId: 4, slug: 'marking', name: 'Marking' },
  { id: 26, categoryId: 4, slug: 'defensive_awareness', name: 'Defensive Awareness' },
  // Technical
  { id: 27, categoryId: 5, slug: 'ball_control', name: 'Ball Control' },
  { id: 28, categoryId: 5, slug: 'dribbling', name: 'Dribbling' },
  { id: 29, categoryId: 5, slug: 'short_passing', name: 'Short Passing' },
  { id: 30, categoryId: 5, slug: 'long_passing', name: 'Long Passing' },
  { id: 31, categoryId: 5, slug: 'crossing', name: 'Crossing' },
  { id: 32, categoryId: 5, slug: 'free_kick_accuracy', name: 'Free Kick Accuracy' },
  { id: 33, categoryId: 5, slug: 'heading_accuracy', name: 'Heading Accuracy' },
  { id: 34, categoryId: 5, slug: 'curve', name: 'Curve' },
  // Goalkeeping
  { id: 35, categoryId: 6, slug: 'diving', name: 'Diving' },
  { id: 36, categoryId: 6, slug: 'handling', name: 'Handling' },
  { id: 37, categoryId: 6, slug: 'reflexes', name: 'Reflexes' },
  { id: 38, categoryId: 6, slug: 'rush_out', name: 'Rush Out' },
  { id: 39, categoryId: 6, slug: 'aerial_reach', name: 'Aerial Reach' },
  { id: 40, categoryId: 6, slug: 'distribution', name: 'Distribution' },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];
export type AttributeSlug = (typeof ATTRIBUTES)[number]['slug'];

export const POSITIONS = [
  { value: 'striker', label: 'Striker', short: 'ST' },
  { value: 'left_wing', label: 'Left Winger', short: 'LW' },
  { value: 'right_wing', label: 'Right Winger', short: 'RW' },
  { value: 'attacking_mid', label: 'Attacking Midfielder', short: 'CAM' },
  { value: 'central_mid', label: 'Central Midfielder', short: 'CM' },
  { value: 'defensive_mid', label: 'Defensive Midfielder', short: 'CDM' },
  { value: 'left_wing_back', label: 'Left Wing-Back', short: 'LWB' },
  { value: 'left_back', label: 'Left Back', short: 'LB' },
  { value: 'right_wing_back', label: 'Right Wing-Back', short: 'RWB' },
  { value: 'right_back', label: 'Right Back', short: 'RB' },
  { value: 'center_back', label: 'Center Back', short: 'CB' },
  { value: 'goalkeeper', label: 'Goalkeeper', short: 'GK' },
] as const;

export type Position = (typeof POSITIONS)[number]['value'];

export const APP_TIME_ZONE = 'America/New_York';
export const DRILL_DAILY_LIMIT = 3;
export const BOOST_MULTIPLIER = 1.5;
export const BOOST_DAYS = 7;
export const MILESTONE_LIMIT = 3;
export const MILESTONE_REWARD = { daily: 20, weekly: 75 } as const;
export const STARTING_COINS = 0;
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

/** Skill moves and weak foot are 1–5 stars (docs/decisions.md#star-ratings). */
export const MIN_STARS = 1;
export const MAX_STARS = 5;
