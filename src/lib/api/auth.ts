import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { profiles, type Profile } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';
import { ApiError } from './errors';

/** The logged-in user's id from the session cookie. Throws 401 unauthorized if there is none. */
export async function requireUser(): Promise<{ userId: string }> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (typeof userId !== 'string' || !userId) {
    throw new ApiError(401, 'unauthorized', 'You need to log in');
  }
  return { userId };
}

/** The logged-in user and their profile. Throws 401, or 403 onboarding_required if not onboarded. */
export async function requireProfile(): Promise<{ userId: string; profile: Profile }> {
  const { userId } = await requireUser();
  const [profile] = await db.select().from(profiles).where(eq(profiles.id, userId)).limit(1);
  if (!profile) {
    throw new ApiError(403, 'onboarding_required', 'Finish onboarding first');
  }
  return { userId, profile };
}
