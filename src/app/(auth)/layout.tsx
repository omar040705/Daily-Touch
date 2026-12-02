import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

/** Login and register: logged-in users have no business here, so send them to their profile. */
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims?.sub) redirect('/profile');

  return (
    <main className="flex flex-1 flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
