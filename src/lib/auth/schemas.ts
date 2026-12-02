import { z } from 'zod';

export const PASSWORD_MIN_LENGTH = 8;

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address'));

/** Body of POST /api/auth/register. Also used by the register form for client-side checks. */
export const registerSchema = z.object({
  email,
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`),
});
export type RegisterInput = z.infer<typeof registerSchema>;

/**
 * Body of POST /api/auth/login. The password only has to be present: checking its length here
 * would tell a caller something about the password policy before the credentials are checked.
 */
export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
});
export type LoginInput = z.infer<typeof loginSchema>;
