import 'server-only';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

/**
 * The session user's id for a server component, or a redirect to /login. Pages render in
 * parallel with the (app) layout, so they can't rely on its redirect having happened first.
 * (The layout still sends users without a profile to /onboarding.)
 */
export async function requirePageUserId(): Promise<string> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (typeof userId !== 'string' || !userId) redirect('/login');
  return userId;
}
