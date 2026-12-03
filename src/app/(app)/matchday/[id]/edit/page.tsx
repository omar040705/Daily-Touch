import Link from 'next/link';
import { notFound } from 'next/navigation';
import { uuidParam } from '@/lib/api/validation';
import { today } from '@/lib/dates';
import { requirePageUserId } from '@/lib/drills/session';
import { findMatch, getUserPosition } from '@/lib/matches/queries';
import { MatchForm } from '../../match-form';

export default async function EditMatchPage(props: PageProps<'/matchday/[id]/edit'>) {
  const userId = await requirePageUserId();
  const { id } = await props.params;
  if (!uuidParam.safeParse(id).success) notFound();
  const [match, position] = await Promise.all([findMatch(userId, id), getUserPosition(userId)]);
  if (!match) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href={`/matchday/${id}`} className="text-sm text-muted-foreground hover:underline">
        ← Back to match
      </Link>
      <h1 className="text-3xl font-bold tracking-tight">Edit match</h1>
      <MatchForm today={today()} isGoalkeeper={position === 'goalkeeper'} match={match} />
    </div>
  );
}
