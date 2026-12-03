import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { requirePageUserId } from '@/lib/drills/session';
import { listMatches } from '@/lib/matches/queries';
import { categoryName, formatLongDate, formatShortDate } from '@/lib/matches/rules';
import type { MatchDto } from '@/lib/matches/types';

/** "1 G · 2 A · 3 SoT …", only the non-zero stats besides minutes. */
function statLine(m: MatchDto): string {
  const parts: [number, string][] = [
    [m.goals, 'G'],
    [m.assists, 'A'],
    [m.shotsOnTarget, 'SoT'],
    [m.dribblesCompleted, 'drb'],
    [m.passesCompleted, 'pass'],
    [m.tacklesWon, 'tkl'],
    [m.saves, 'saves'],
  ];
  const shown = parts.filter(([n]) => n > 0).map(([n, label]) => `${n} ${label}`);
  if (m.cleanSheet) shown.push('clean sheet');
  return shown.length ? shown.join(' · ') : 'No stats';
}

export default async function MatchdayPage() {
  const userId = await requirePageUserId();
  const { matches, activeBoosts } = await listMatches(userId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Matchday</h1>
          <p className="mt-1 text-muted-foreground">
            Log your matches. A good game boosts a category&apos;s drill XP for 7 days.
          </p>
        </div>
        <Link href="/matchday/new" className={buttonVariants({ size: 'lg' })}>
          Log match
        </Link>
      </div>

      <section aria-labelledby="boosts-heading" className="space-y-3">
        <h2 id="boosts-heading" className="text-lg font-semibold">
          Active boosts
        </h2>
        {activeBoosts.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No active boosts. Log a match to earn one.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-3">
            {activeBoosts.map((b) => (
              <li key={b.categoryId}>
                <Link
                  href={`/training?category=${b.categorySlug}`}
                  className="flex items-center gap-2 rounded-lg border border-amber-400/60 bg-amber-400/10 px-3 py-2 text-sm hover:bg-amber-400/20"
                >
                  <span className="font-medium">{categoryName(b.categorySlug)}</span>
                  <Badge className="bg-amber-400 text-black">×{b.multiplier}</Badge>
                  <span className="text-muted-foreground">
                    expires {formatShortDate(b.expiresOn)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="history-heading" className="space-y-3">
        <h2 id="history-heading" className="text-lg font-semibold">
          Match history
        </h2>
        {matches.length === 0 ? (
          <p className="text-sm text-muted-foreground">No matches logged yet.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {matches.map((m) => (
              <li key={m.id}>
                <Link
                  href={`/matchday/${m.id}`}
                  className="block h-full rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <Card size="sm" className="h-full transition-colors hover:bg-muted/50">
                    <CardHeader>
                      <CardTitle>{formatLongDate(m.playedOn)}</CardTitle>
                      <CardDescription>{m.minutesPlayed} minutes</CardDescription>
                    </CardHeader>
                    <CardContent className="text-sm">{statLine(m)}</CardContent>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
