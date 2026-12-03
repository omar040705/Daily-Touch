import Link from 'next/link';
import { today } from '@/lib/dates';
import { requirePageUserId } from '@/lib/drills/session';
import { getUserPosition } from '@/lib/matches/queries';
import { MatchForm } from '../match-form';

export default async function NewMatchPage() {
  const userId = await requirePageUserId();
  const position = await getUserPosition(userId);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/matchday" className="text-sm text-muted-foreground hover:underline">
        ← Matchday
      </Link>
      <h1 className="text-3xl font-bold tracking-tight">Log a match</h1>
      <MatchForm today={today()} isGoalkeeper={position === 'goalkeeper'} />
    </div>
  );
}
