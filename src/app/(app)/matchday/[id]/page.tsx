import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BoostChip } from '@/components/coins';
import { PageHeader, SectionTitle } from '@/components/page-header';
import { buttonVariants } from '@/components/ui/button';
import { uuidParam } from '@/lib/api/validation';
import { BOOST_MULTIPLIER } from '@/lib/constants';
import { requirePageUserId } from '@/lib/drills/session';
import { getMatchDetail } from '@/lib/matches/queries';
import { categoryName, formatLongDate, formatShortDate } from '@/lib/matches/rules';
import { DeleteMatch } from './delete-match';

export default async function MatchPage(props: PageProps<'/matchday/[id]'>) {
  const userId = await requirePageUserId();
  const { id } = await props.params;
  if (!uuidParam.safeParse(id).success) notFound();
  const detail = await getMatchDetail(userId, id);
  if (!detail) notFound();
  const { match: m, triggeredBoost: boost } = detail;

  const stats: [string, string | number][] = [
    ['Minutes played', m.minutesPlayed],
    ['Goals', m.goals],
    ['Assists', m.assists],
    ['Shots on target', m.shotsOnTarget],
    ['Dribbles completed', m.dribblesCompleted],
    ['Passes completed', m.passesCompleted],
    ['Tackles won', m.tacklesWon],
    ['Saves', m.saves],
    ['Clean sheet', m.cleanSheet ? 'Yes' : 'No'],
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        back={{ href: '/matchday', label: 'Matchday' }}
        eyebrow={`Match · ${m.minutesPlayed} minutes`}
        title={formatLongDate(m.playedOn)}
        actions={
          <>
            <Link
              href={`/matchday/${m.id}/edit`}
              className={buttonVariants({ variant: 'outline' })}
            >
              Edit
            </Link>
            <DeleteMatch matchId={m.id} />
          </>
        }
      />

      <section className="rounded-2xl border bg-card p-5">
        <SectionTitle className="text-2xl">Boost</SectionTitle>
        <div className="mt-3 text-sm">
          {boost ? (
            <p className="flex flex-wrap items-center gap-3">
              {boost.active ? (
                <BoostChip multiplier={BOOST_MULTIPLIER} />
              ) : (
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold">
                  {BOOST_MULTIPLIER}× XP
                </span>
              )}
              <span className="font-semibold">{categoryName(boost.categorySlug)}</span>
              <span className="text-muted-foreground">
                {boost.active
                  ? `active until ${formatShortDate(boost.expiresOn)}`
                  : `expired ${formatShortDate(boost.expiresOn)}`}
              </span>
            </p>
          ) : (
            <p className="text-muted-foreground">This match didn&apos;t earn a boost.</p>
          )}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border">
        <dl className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3">
          {stats.map(([label, value]) => (
            <div key={label} className="bg-card p-4">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-display text-3xl leading-none font-black tabular-nums">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
