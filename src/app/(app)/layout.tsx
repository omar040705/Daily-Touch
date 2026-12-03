import { eq } from 'drizzle-orm';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { db } from '@/db';
import { profiles } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';
import { LogoutButton } from './logout-button';
import { NavMenu } from './nav-menu';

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
      <header className="border-b">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Link href="/profile" className="mr-auto font-bold sm:mr-0">
            Daily Touch
          </Link>
          <NavMenu />
          <span className="text-sm font-medium" aria-label="Coin balance">
            🪙 {profile.coins}
          </span>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
