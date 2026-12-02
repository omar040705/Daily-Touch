import type { Position } from '@/lib/constants';

export type Experience = 'lt1' | '1to3' | '3to5' | '5plus';
export type Frequency = '0to1' | '2to3' | '4plus';
export type Level = 'recreational' | 'school' | 'club' | 'academy';

export type OnboardingInput = {
  position: Position;
  experience: Experience;
  frequency: Frequency;
  level: Level;
};

export type ApplyXpResult = {
  attributeId: number;
  oldRating: number;
  newRating: number;
  xp: number;
  xpToNext: number;
  categoryId: number;
  categoryRating: number;
  overall: number;
};
