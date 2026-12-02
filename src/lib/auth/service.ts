import 'server-only';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { profiles } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';
import { mapSignInError, mapSignUpError } from './errors';
import type { LoginInput, RegisterInput } from './schemas';

/**
 * Creates the account and logs the user in. The cookie-based server client writes the session
 * cookie onto the response (email confirmation is off in Supabase, so sign-up returns a session).
 */
export async function register({ email, password }: RegisterInput): Promise<{ userId: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw mapSignUpError(error);
  if (!data.user) throw new Error('signUp returned no user and no error');
  if (!data.session) {
    // Only happens if "Confirm email" is turned back on in the Supabase project.
    console.warn('[auth] signUp returned no session: is email confirmation enabled?');
  }
  return { userId: data.user.id };
}

/** Logs the user in and reports whether they have finished onboarding. */
export async function login({
  email,
  password,
}: LoginInput): Promise<{ userId: string; hasProfile: boolean }> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw mapSignInError(error);

  const userId = data.user.id;
  return { userId, hasProfile: await hasProfile(userId) };
}

/** Ends the session and clears the session cookie. */
export async function logout(): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function hasProfile(userId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  return row !== undefined;
}
