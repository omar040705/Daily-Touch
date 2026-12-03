import { PageHeader } from '@/components/page-header';
import { today } from '@/lib/dates';
import { requirePageUserId } from '@/lib/drills/session';
import { getUserPosition } from '@/lib/matches/queries';
import { MatchForm } from '../match-form';

export default async function NewMatchPage() {
  const userId = await requirePageUserId();
  const position = await getUserPosition(userId);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        back={{ href: '/matchday', label: 'Matchday' }}
        eyebrow="Matchday"
        title="Log a match"
      />
      <MatchForm today={today()} isGoalkeeper={position === 'goalkeeper'} />
    </div>
  );
}
