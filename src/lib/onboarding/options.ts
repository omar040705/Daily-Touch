// Onboarding answers and their labels. Client-safe (no DB imports): used by the form and the
// Zod schema. The bonus each answer gives lives in src/lib/ratings/math.ts.
import type { Experience, Frequency, Level } from '@/lib/ratings/types';

export const EXPERIENCE_OPTIONS = [
  { value: 'lt1', label: 'Less than 1 year' },
  { value: '1to3', label: '1–3 years' },
  { value: '3to5', label: '3–5 years' },
  { value: '5plus', label: '5+ years' },
] as const satisfies readonly { value: Experience; label: string }[];

export const FREQUENCY_OPTIONS = [
  { value: '0to1', label: '0–1 sessions a week' },
  { value: '2to3', label: '2–3 sessions a week' },
  { value: '4plus', label: '4+ sessions a week' },
] as const satisfies readonly { value: Frequency; label: string }[];

export const LEVEL_OPTIONS = [
  { value: 'recreational', label: 'Recreational' },
  { value: 'school', label: 'School team' },
  { value: 'club', label: 'Club' },
  { value: 'academy', label: 'Academy' },
] as const satisfies readonly { value: Level; label: string }[];

export const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;
