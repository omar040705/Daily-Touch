import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { Coins } from '@/components/coins';
import { Wordmark } from '@/components/wordmark';
import { db } from '@/db';
import { profiles } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';
import { LogoutButton } from './logout-button';
import { NavLinks } from './nav-links';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (typeof userId !== 'string') redirect('/login');

  const [profile] = await db
    .select({ username: profiles.username, coins: profiles.coins })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  if (!profile) redirect('/onboarding');

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b bg-sidebar">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 px-4 py-3 sm:px-6">
          <Wordmark href="/profile" />
          <NavLinks />
          <div className="flex items-center gap-2">
            <span
              className="rounded-full border border-input px-3.5 py-1.5 text-sm"
              title="Coin balance"
            >
              <Coins amount={profile.coins} />
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
