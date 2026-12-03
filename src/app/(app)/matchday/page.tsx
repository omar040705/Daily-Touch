import Link from 'next/link';
import { BoostChip } from '@/components/coins';
import { PageHeader, SectionTitle } from '@/components/page-header';
import { buttonVariants } from '@/components/ui/button';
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
      <PageHeader
        eyebrow="Matchday"
        title="Play well. Train harder."
        description="Log your matches. A good game boosts one category's drill XP for 7 days."
        actions={
          <Link
            href="/matchday/new"
            className={buttonVariants({ size: 'lg', className: 'h-11 px-5 font-bold' })}
          >
            Log match
          </Link>
        }
      />

      <section aria-labelledby="boosts-heading" className="space-y-3">
        <SectionTitle id="boosts-heading">Active boosts</SectionTitle>
        {activeBoosts.length === 0 ? (
          <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
            No active boosts. Log a match to earn one.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-3">
            {activeBoosts.map((b) => (
              <li key={b.categoryId}>
                <Link
                  href={`/training?category=${b.categorySlug}`}
                  className="flex min-h-11 items-center gap-3 rounded-xl border border-[#3a4a1c] bg-boost px-4 py-2 text-sm hover:border-primary"
                >
                  <BoostChip multiplier={b.multiplier} />
                  <span className="font-semibold">{categoryName(b.categorySlug)}</span>
                  <span className="font-mono text-xs text-[#c4e39a]">
                    expires {formatShortDate(b.expiresOn)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="history-heading" className="space-y-3">
        <SectionTitle id="history-heading">Match history</SectionTitle>
        {matches.length === 0 ? (
          <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
            No matches logged yet.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {matches.map((m) => (
              <li key={m.id}>
                <Link
                  href={`/matchday/${m.id}`}
                  className="block h-full rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <div className="flex h-full flex-col gap-3 rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/30">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-2xl leading-none font-extrabold uppercase">
                        {formatLongDate(m.playedOn)}
                      </span>
                      <span className="font-display text-2xl leading-none font-black text-primary">
                        {m.minutesPlayed}&apos;
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{statLine(m)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
