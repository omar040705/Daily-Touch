import { redirect } from 'next/navigation';
import { Wordmark } from '@/components/wordmark';
import { createClient } from '@/lib/supabase/server';

/** Login and register: logged-in users have no business here, so send them to their profile. */
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims?.sub) redirect('/profile');

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 bg-[radial-gradient(60%_50%_at_50%_0%,#1a2410_0%,transparent_70%)] p-4">
      <Wordmark className="text-4xl" />
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
