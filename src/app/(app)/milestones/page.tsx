import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/api';
import { MILESTONE_LIMIT } from '@/lib/constants';
import { addDays, today as appToday } from '@/lib/dates';
import { listCurrentMilestones } from '@/lib/milestones/queries';
import { currentPeriodStart, rewardFor } from '@/lib/milestones/rules';
import { MilestoneSection } from './milestone-section';

const dayLabel = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', // the inputs are already app-time-zone calendar dates
  weekday: 'short',
  month: 'short',
  day: 'numeric',
});
const fmt = (date: string) => dayLabel.format(new Date(`${date}T00:00:00Z`));

export default async function MilestonesPage() {
  // The layout already redirects; this keeps the page safe on its own.
  const { userId } = await requireUser().catch(() => redirect('/login'));
  const today = appToday();
  const milestones = await listCurrentMilestones(userId, undefined, today);
  const weekStart = currentPeriodStart('weekly', today);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Milestones</h1>
        <p className="mt-1 text-muted-foreground">
          Set up to {MILESTONE_LIMIT} goals for today and {MILESTONE_LIMIT} for this week. Tick one
          off when you&apos;ve done it to claim its coins.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <MilestoneSection
          period="daily"
          heading="Today"
          subheading={`${fmt(today)} · resets at midnight Eastern`}
          milestones={milestones.filter((m) => m.period === 'daily')}
          limit={MILESTONE_LIMIT}
          reward={rewardFor('daily')}
        />
        <MilestoneSection
          period="weekly"
          heading="This week"
          subheading={`${fmt(weekStart)} – ${fmt(addDays(weekStart, 6))} · resets on Monday`}
          milestones={milestones.filter((m) => m.period === 'weekly')}
          limit={MILESTONE_LIMIT}
          reward={rewardFor('weekly')}
        />
      </div>
    </div>
  );
}
