import { z } from 'zod';
import { POSITIONS } from '@/lib/constants';
import { EXPERIENCE_OPTIONS, FREQUENCY_OPTIONS, LEVEL_OPTIONS, USERNAME_PATTERN } from './options';

const values = <T extends string>(options: readonly { value: T }[]) =>
  options.map((o) => o.value) as [T, ...T[]];

/** Body of POST /api/profile/onboarding (docs/api.md). The username comes out lowercased. */
export const onboardingSchema = z.object({
  username: z
    .string()
    .regex(USERNAME_PATTERN, '3–20 characters: letters, numbers and underscores')
    .toLowerCase(),
  position: z.enum(values(POSITIONS)),
  experience: z.enum(values(EXPERIENCE_OPTIONS)),
  frequency: z.enum(values(FREQUENCY_OPTIONS)),
  level: z.enum(values(LEVEL_OPTIONS)),
});

export type OnboardingBody = z.infer<typeof onboardingSchema>;
