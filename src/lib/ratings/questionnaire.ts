// The onboarding questionnaire (docs/decisions.md#onboarding--starting-ratings). Pure data, safe
// for client code: the form renders it and computeStartingRatings scores it.
//
// Every attribute belongs to exactly one question. The more confident the answer, the more points
// that question's attributes get. Questions that don't apply to a position (e.g. finishing for a
// goalkeeper, or any goalkeeping question for an outfield player) aren't asked.
import type { AttributeSlug, CategorySlug, Position } from '@/lib/constants';

export type Confidence = 1 | 2 | 3 | 4 | 5;

/** The five answers every question offers, weakest first, and the points each one adds. */
export const CONFIDENCE_LEVELS = [
  { value: 1, label: 'Not yet', bonus: -6 },
  { value: 2, label: 'Getting there', bonus: 0 },
  { value: 3, label: 'Solid', bonus: 7 },
  { value: 4, label: 'Strong', bonus: 14 },
  { value: 5, label: 'Standout', bonus: 22 },
] as const satisfies readonly { value: Confidence; label: string; bonus: number }[];

/** The answer used for a question that wasn't asked: no bonus either way. */
export const NEUTRAL_CONFIDENCE: Confidence = 2;

export type Audience = 'all' | 'outfield' | 'goalkeeper';

export type Question = {
  id: string;
  section: CategorySlug;
  prompt: string;
  attributes: readonly AttributeSlug[];
  audience: Audience;
};

export const QUESTIONS = [
  // Physical
  {
    id: 'pace',
    section: 'physical',
    prompt: 'How quick are you, both off the mark and in a flat-out sprint?',
    attributes: ['sprint_speed', 'acceleration'],
    audience: 'all',
  },
  {
    id: 'strength',
    section: 'physical',
    prompt: 'How well do you hold off opponents and stay on your feet in duels?',
    attributes: ['strength', 'balance'],
    audience: 'all',
  },
  {
    id: 'engine',
    section: 'physical',
    prompt: 'Can you keep pressing and running hard for the whole game?',
    attributes: ['stamina', 'work_rate'],
    audience: 'all',
  },
  {
    id: 'agility',
    section: 'physical',
    prompt: 'How sharp are you when turning and changing direction?',
    attributes: ['agility'],
    audience: 'all',
  },
  {
    id: 'aerial',
    section: 'physical',
    prompt: 'How strong are you in the air, jumping and heading?',
    attributes: ['jumping', 'heading_accuracy'],
    audience: 'all',
  },
  // Mental
  {
    id: 'composure',
    section: 'mental',
    prompt: 'Do you stay calm and switched on under pressure for the full game?',
    attributes: ['composure', 'concentration'],
    audience: 'all',
  },
  {
    id: 'vision',
    section: 'mental',
    prompt: 'Do you spot the right option early and make good decisions on the ball?',
    attributes: ['decision_making', 'vision'],
    audience: 'all',
  },
  {
    id: 'reactions',
    section: 'mental',
    prompt: 'Are you first to loose balls, and do you keep fighting when it gets tough?',
    attributes: ['reactions', 'tenacity'],
    audience: 'all',
  },
  {
    id: 'movement',
    section: 'mental',
    prompt: 'How good is your movement into the right spaces, especially in attack?',
    attributes: ['positioning', 'offensive_awareness'],
    audience: 'outfield',
  },
  // Shooting
  {
    id: 'finishing',
    section: 'shooting',
    prompt: 'How clinical are you in front of goal, including volleys and first-time finishes?',
    attributes: ['finishing', 'volleys'],
    audience: 'outfield',
  },
  {
    id: 'striking',
    section: 'shooting',
    prompt: 'Can you strike the ball hard and hit the target from distance?',
    attributes: ['long_shots', 'shot_power'],
    audience: 'outfield',
  },
  {
    id: 'set_pieces',
    section: 'shooting',
    prompt: 'How good are you from penalties and direct free kicks?',
    attributes: ['penalties', 'free_kick_accuracy'],
    audience: 'outfield',
  },
  // Technical
  {
    id: 'dribbling',
    section: 'technical',
    prompt: 'How comfortable are you keeping the ball close and beating a player 1v1?',
    attributes: ['ball_control', 'dribbling'],
    audience: 'outfield',
  },
  {
    id: 'passing',
    section: 'technical',
    prompt: 'How accurate is your passing, short and long?',
    attributes: ['short_passing', 'long_passing'],
    audience: 'all',
  },
  {
    id: 'crossing',
    section: 'technical',
    prompt: 'How well do you whip in crosses and bend the ball?',
    attributes: ['crossing', 'curve'],
    audience: 'outfield',
  },
  // Defending
  {
    id: 'tackling',
    section: 'defending',
    prompt: 'How well do you win the ball back with tackles, standing or sliding?',
    attributes: ['stand_tackling', 'slide_tackling'],
    audience: 'outfield',
  },
  {
    id: 'reading',
    section: 'defending',
    prompt: 'Do you read the game, cutting out passes and tracking your runner?',
    attributes: ['interceptions', 'marking', 'defensive_awareness'],
    audience: 'outfield',
  },
  // Goalkeeping
  {
    id: 'shot_stopping',
    section: 'goalkeeping',
    prompt: 'How good are you at diving saves and reaction stops?',
    attributes: ['diving', 'reflexes'],
    audience: 'goalkeeper',
  },
  {
    id: 'handling',
    section: 'goalkeeping',
    prompt: 'Do you hold on to shots and claim crosses cleanly?',
    attributes: ['handling', 'aerial_reach'],
    audience: 'goalkeeper',
  },
  {
    id: 'sweeping',
    section: 'goalkeeping',
    prompt: 'How confident are you coming off your line and in 1v1s?',
    attributes: ['rush_out'],
    audience: 'goalkeeper',
  },
  {
    id: 'distribution',
    section: 'goalkeeping',
    prompt: 'How good is your distribution: throws, kicks and playing out from the back?',
    attributes: ['distribution'],
    audience: 'goalkeeper',
  },
] as const satisfies readonly Question[];

export type QuestionId = (typeof QUESTIONS)[number]['id'];
export type Answers = Partial<Record<QuestionId, Confidence>>;

/** The two star questions. Their answers set the starting skill moves and weak foot. */
export const STAR_QUESTIONS = [
  {
    id: 'skillMoves',
    label: 'Skill moves',
    prompt: 'How often do you use skill moves and tricks to beat players?',
  },
  {
    id: 'weakFoot',
    label: 'Weak foot',
    prompt: 'How comfortable are you using your weaker foot?',
  },
] as const;

/** Starting stars for each answer. 5★ can't be picked: it has to be earned. */
export const STARTING_STARS: Record<Confidence, number> = { 1: 1, 2: 2, 3: 2, 4: 3, 5: 4 };

export function appliesTo(question: { audience: Audience }, position: Position): boolean {
  if (question.audience === 'all') return true;
  return (question.audience === 'goalkeeper') === (position === 'goalkeeper');
}

/** The questions a player in `position` is asked, in order. */
export function questionsFor(position: Position): readonly (typeof QUESTIONS)[number][] {
  return QUESTIONS.filter((q) => appliesTo(q, position));
}
