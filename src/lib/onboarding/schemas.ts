import { z } from 'zod';
import { POSITIONS } from '@/lib/constants';
import {
  QUESTIONS,
  questionsFor,
  type Confidence,
  type QuestionId,
} from '@/lib/ratings/questionnaire';
import { EXPERIENCE_OPTIONS, FREQUENCY_OPTIONS, LEVEL_OPTIONS, USERNAME_PATTERN } from './options';

const values = <T extends string>(options: readonly { value: T }[]) =>
  options.map((o) => o.value) as [T, ...T[]];

const confidence = z
  .number()
  .int()
  .min(1)
  .max(5)
  .transform((n) => n as Confidence);

const answers = z.object(
  Object.fromEntries(QUESTIONS.map((q) => [q.id, confidence.optional()])) as Record<
    QuestionId,
    z.ZodOptional<typeof confidence>
  >,
);

/**
 * Body of POST /api/profile/onboarding (docs/api.md). The username comes out lowercased. Every
 * question asked for the chosen position must be answered; answers to other questions are ignored.
 */
export const onboardingSchema = z
  .object({
    username: z
      .string()
      .regex(USERNAME_PATTERN, '3–20 characters: letters, numbers and underscores')
      .toLowerCase(),
    position: z.enum(values(POSITIONS)),
    experience: z.enum(values(EXPERIENCE_OPTIONS)),
    frequency: z.enum(values(FREQUENCY_OPTIONS)),
    level: z.enum(values(LEVEL_OPTIONS)),
    answers,
    skillMoves: confidence,
    weakFoot: confidence,
  })
  .superRefine((body, ctx) => {
    for (const q of questionsFor(body.position)) {
      if (body.answers[q.id] === undefined) {
        ctx.addIssue({ code: 'custom', path: ['answers', q.id], message: 'Answer this question' });
      }
    }
  });

export type OnboardingBody = z.infer<typeof onboardingSchema>;
