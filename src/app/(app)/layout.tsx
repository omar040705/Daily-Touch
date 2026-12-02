import { eq } from 'drizzle-orm';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { db } from '@/db';
import { profiles } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';
import { LogoutButton } from './logout-button';

const NAV = [
  { href: '/profile', label: 'Profile' },
  { href: '/training', label: 'Training' },
  { href: '/milestones', label: 'Milestones' },
  { href: '/matchday', label: 'Matchday' },
  { href: '/locker-room', label: 'Locker Room' },
] as const;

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
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-3">
          <Link href="/profile" className="font-bold">
            Daily Touch
          </Link>
          <nav className="flex flex-1 flex-wrap gap-4 text-sm">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="hover:underline">
                {item.label}
              </Link>
            ))}
          </nav>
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
