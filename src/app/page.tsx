import Link from 'next/link';
import { redirect } from 'next/navigation';
import { buttonVariants } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims?.sub) redirect('/profile');

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="text-4xl font-bold tracking-tight">Daily Touch</h1>
      <p className="max-w-md text-muted-foreground">
        Your football improvement tracker. Complete drills, log your matches and watch your player
        card level up.
      </p>
      <div className="flex gap-3">
        <Link href="/login" className={buttonVariants()}>
          Log in
        </Link>
        <Link href="/register" className={buttonVariants({ variant: 'outline' })}>
          Register
        </Link>
      </div>
    </main>
  );
}
