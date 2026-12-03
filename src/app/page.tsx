import Link from 'next/link';
import { redirect } from 'next/navigation';
import { PlayerCard, type PlayerCardProps } from '@/components/player-card';
import { buttonVariants } from '@/components/ui/button';
import { Wordmark } from '@/components/wordmark';
import { CATEGORIES } from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';

// Showcase cards. A known frame slug picks the design without loading the frame's SVG.
function sample(overall: number, ratings: number[], frameUrl: string | null): PlayerCardProps {
  return {
    username: 'You',
    position: 'striker',
    overall,
    photoUrl: null,
    frameUrl,
    categories: CATEGORIES.map((c, i) => ({ slug: c.slug, name: c.name, rating: ratings[i] })),
  };
}

const SHOWCASE = [
  sample(58, [62, 55, 60, 30, 54, 10], null),
  sample(81, [80, 79, 85, 41, 78, 13], null),
  sample(71, [71, 72, 75, 36, 66, 12], 'frames/hero.svg'),
];

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims?.sub) redirect('/profile');

  return (
    <main className="flex flex-1 flex-col bg-[radial-gradient(70%_50%_at_50%_0%,#1a2410_0%,transparent_70%)]">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5">
        <Wordmark />
        <Link href="/login" className={buttonVariants({ variant: 'ghost' })}>
          Log in
        </Link>
      </header>
      <section className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-6 py-10 lg:grid-cols-[1fr_auto]">
        <div className="space-y-6">
          <p className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
            Football improvement tracker
          </p>
          <h1 className="font-display text-7xl leading-[0.9] font-black uppercase sm:text-8xl">
            Earn
            <br />
            the card.
          </h1>
          <p className="max-w-md text-lg text-muted-foreground">
            Complete drills, log your matches and watch every rating on your player card climb.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/register"
              className={buttonVariants({ size: 'lg', className: 'h-12 px-6 text-base font-bold' })}
            >
              Create your card
            </Link>
            <Link
              href="/login"
              className={buttonVariants({
                variant: 'outline',
                size: 'lg',
                className: 'h-12 px-6 text-base',
              })}
            >
              Log in
            </Link>
          </div>
        </div>
        <div className="flex items-end justify-center gap-4" aria-label="Example player cards">
          <div className="hidden -rotate-6 sm:block">
            <PlayerCard {...SHOWCASE[0]} size="md" />
          </div>
          <PlayerCard {...SHOWCASE[2]} size="lg" />
          <div className="hidden rotate-6 sm:block">
            <PlayerCard {...SHOWCASE[1]} size="md" />
          </div>
        </div>
      </section>
    </main>
  );
}
