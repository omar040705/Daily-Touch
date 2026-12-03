import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
      <Link href="/matchday" className="text-sm text-muted-foreground hover:underline">
        ← Matchday
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">{formatLongDate(m.playedOn)}</h1>
        <div className="flex gap-2">
          <Link href={`/matchday/${m.id}/edit`} className={buttonVariants({ variant: 'outline' })}>
            Edit
          </Link>
          <DeleteMatch matchId={m.id} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Boost</CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          {boost ? (
            <p className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{categoryName(boost.categorySlug)}</span>
              <Badge className={boost.active ? 'bg-amber-400 text-black' : undefined}>
                ×{BOOST_MULTIPLIER}
              </Badge>
              <span className="text-muted-foreground">
                {boost.active
                  ? `active until ${formatShortDate(boost.expiresOn)}`
                  : `expired ${formatShortDate(boost.expiresOn)}`}
              </span>
            </p>
          ) : (
            <p className="text-muted-foreground">This match didn&apos;t earn a boost.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Stats</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {stats.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b py-1">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
