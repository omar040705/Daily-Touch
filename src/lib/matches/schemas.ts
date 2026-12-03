import { z } from 'zod';
import { today } from '@/lib/dates';

const stat = (max: number) => z.number().int().min(0).max(max);

/** `playedOn`: a real 'YYYY-MM-DD' date, not after today in the app time zone. */
const playedOn = z.iso
  .date()
  .refine((d) => d <= today(), { message: "The match date can't be in the future" });

/** Every match field, with the ranges from docs/schema.md#matches. */
const matchFields = {
  playedOn,
  minutesPlayed: stat(150),
  goals: stat(99),
  assists: stat(99),
  shotsOnTarget: stat(99),
  dribblesCompleted: stat(99),
  passesCompleted: stat(500),
  tacklesWon: stat(99),
  saves: stat(99),
  cleanSheet: z.boolean(),
};

/** The upper limit of each numeric field, for the form's `max` attributes. */
export const MATCH_STAT_MAX = {
  minutesPlayed: 150,
  goals: 99,
  assists: 99,
  shotsOnTarget: 99,
  dribblesCompleted: 99,
  passesCompleted: 500,
  tacklesWon: 99,
  saves: 99,
} as const;

/** `POST /api/matches`. `saves` and `cleanSheet` are optional (0 / false). */
export const matchInputSchema = z.object({
  ...matchFields,
  saves: matchFields.saves.default(0),
  cleanSheet: matchFields.cleanSheet.default(false),
});
export type MatchInput = z.infer<typeof matchInputSchema>;

/**
 * `PATCH /api/matches/:id`: any subset of the fields, at least one. Built from the fields without
 * defaults, so a missing `saves` / `cleanSheet` stays unchanged instead of resetting.
 */
export const matchPatchSchema = z
  .object(matchFields)
  .partial()
  .refine((p) => Object.values(p).some((v) => v !== undefined), {
    message: 'Send at least one field to change',
  });
export type MatchPatch = z.infer<typeof matchPatchSchema>;
