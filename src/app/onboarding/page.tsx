import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { Wordmark } from '@/components/wordmark';
import { db } from '@/db';
import { profiles } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';
import { OnboardingForm } from './onboarding-form';

export default async function OnboardingPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (typeof userId !== 'string') redirect('/login');

  const [profile] = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  if (profile) redirect('/profile');

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
      <Wordmark className="mb-10 inline-block" />
      <PageHeader
        eyebrow="Scouting report"
        title="Build your player card"
        description="Tell us how you play. Your answers set your starting ratings, so your strengths show on the card from day one."
      />
      <OnboardingForm />
    </main>
  );
}
