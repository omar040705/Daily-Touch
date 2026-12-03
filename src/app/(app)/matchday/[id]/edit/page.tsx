import { PageHeader } from '@/components/page-header';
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
      <PageHeader
        back={{ href: `/matchday/${id}`, label: 'Back to match' }}
        eyebrow="Matchday"
        title="Edit match"
      />
      <MatchForm today={today()} isGoalkeeper={position === 'goalkeeper'} match={match} />
    </div>
  );
}
