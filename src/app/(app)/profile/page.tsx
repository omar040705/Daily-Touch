import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BoostChip, Coins } from '@/components/coins';
import { SectionTitle } from '@/components/page-header';
import { PlayerCard } from '@/components/player-card';
import { POSITION_SHORT } from '@/components/player-card/tier';
import { RatingLegend } from '@/components/rating';
import { db } from '@/db';
import { requireUser } from '@/lib/api';
import { getActiveBoosts } from '@/lib/boosts';
import { APP_TIME_ZONE, CATEGORIES, POSITIONS } from '@/lib/constants';
import { getDrillHistory } from '@/lib/drills/queries';
import { categoryName, formatShortDate } from '@/lib/matches/rules';
import { getAttributeStats, getProfileDto, toPlayerCard } from '@/lib/profile/queries';
import { POSITION_WEIGHTS } from '@/lib/ratings/weights';
import { starProgress } from '@/lib/stars/rules';
import { AttributeDetails } from './attribute-details';
import { CrestUploader } from './crest-uploader';
import { PhotoUploader } from './photo-uploader';
import { StarRatings } from './star-ratings';

const when = new Intl.DateTimeFormat('en-US', {
  timeZone: APP_TIME_ZONE,
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

export default async function ProfilePage() {
  // The layout already redirects; this keeps the page safe on its own.
  const { userId } = await requireUser().catch(() => redirect('/login'));
  const [dto, stats, boosts, history] = await Promise.all([
    getProfileDto(userId),
    getAttributeStats(userId),
    getActiveBoosts(db, userId),
    getDrillHistory(userId, { limit: 5 }),
  ]);
  if (!dto) redirect('/onboarding');

  const { profile, categories } = dto;
  const positionLabel = POSITIONS.find((p) => p.value === profile.position)?.label;
  const isKeeper = profile.position === 'goalkeeper';
  const weights = POSITION_WEIGHTS[profile.position];
  const maxWeight = Math.max(...Object.values(weights));
  // Outfield players don't see a goalkeeping rating anywhere on their card (it counts 0% anyway).
  const shown = isKeeper ? categories : categories.filter((c) => c.slug !== 'goalkeeping');
  const breakdown = shown.map((c) => ({
    ...c,
    label: CATEGORIES.find((x) => x.slug === c.slug)?.label ?? c.name,
    weight: weights[c.slug],
    contribution: weights[c.slug] * c.rating,
  }));
  const exact = breakdown.reduce((sum, c) => sum + c.contribution, 0);
  const ratingsBySlug = new Map(
    stats.categories.flatMap((c) => c.attributes.map((a) => [a.slug, a.rating] as const)),
  );

  return (
    <div className="space-y-10">
      {/* Hero: card, identity, how the overall is built */}
      <section className="flex flex-wrap items-stretch gap-6">
        <div className="flex flex-none items-center justify-center rounded-2xl border bg-[radial-gradient(90%_70%_at_50%_30%,#1e2530_0%,#11151a_70%)] px-8 py-7">
          <PlayerCard
            {...toPlayerCard(profile, stats)}
            frameUrl={profile.equippedCosmetic?.assetUrl ?? null}
            size="lg"
          />
        </div>

        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-5">
          <div>
            <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">
              {positionLabel} · {POSITION_SHORT[profile.position]}
            </p>
            <h1 className="mt-1 font-display text-6xl leading-[0.95] font-black break-words uppercase">
              {profile.username}
            </h1>
          </div>
          <dl className="overflow-hidden rounded-xl border text-sm">
            {[
              ['Position', positionLabel],
              ['Overall', profile.overall],
              ['Skill moves', `${profile.skillMoves}★`],
              ['Weak foot', `${profile.weakFoot}★`],
              ['Coins', <Coins key="c" amount={profile.coins} />],
              ['Card frame', profile.equippedCosmetic?.name ?? 'Default'],
              [
                'Active boosts',
                boosts.length ? boosts.map((b) => categoryName(b.categorySlug)).join(', ') : 'None',
              ],
            ].map(([k, value]) => (
              <div
                key={String(k)}
                className="flex justify-between gap-4 border-b bg-card px-4 py-2.5 last:border-b-0"
              >
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-x-6 gap-y-4">
            <PhotoUploader />
            <CrestUploader hasCrest={profile.crestUrl !== null} />
          </div>
        </div>

        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-4 rounded-2xl border bg-card p-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <SectionTitle className="text-2xl">How your {profile.overall} is built</SectionTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {positionLabel} weights. Categories at 0% don&apos;t count.
              </p>
            </div>
            <span className="font-display text-6xl leading-[0.85] font-black text-primary">
              {profile.overall}
            </span>
          </div>
          <ul className="space-y-3">
            {breakdown.map((c) => (
              <li
                key={c.slug}
                className="grid grid-cols-[44px_minmax(0,1fr)_52px] items-center gap-3"
              >
                <span
                  className={`font-mono text-sm font-bold ${c.weight > 0 ? '' : 'text-muted-foreground'}`}
                  title={c.name}
                >
                  {c.label}
                </span>
                <span
                  className="h-2.5 overflow-hidden rounded-full bg-secondary"
                  role="img"
                  aria-label={`${c.name}: weight ${Math.round(c.weight * 100)}%`}
                >
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${(c.weight / maxWeight) * 100}%` }}
                  />
                </span>
                <span className="text-right font-mono text-sm text-muted-foreground tabular-nums">
                  {c.contribution.toFixed(1)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-auto flex justify-between border-t pt-3 font-mono text-sm text-muted-foreground">
            <span>Σ weight × rating</span>
            <span className="text-foreground">
              {exact.toFixed(2)} → {profile.overall}
            </span>
          </p>
        </div>
      </section>

      {/* Active boosts */}
      {boosts.map((b) => (
        <section
          key={b.categoryId}
          className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-[#3a4a1c] bg-boost px-5 py-4"
        >
          <BoostChip multiplier={b.multiplier} />
          <p>
            <strong>{categoryName(b.categorySlug)} boost</strong> from a recent match.{' '}
            <Link
              href={`/training?category=${b.categorySlug}`}
              className="text-primary hover:underline"
            >
              Find {categoryName(b.categorySlug).toLowerCase()} drills
            </Link>
          </p>
          <span className="ml-auto font-mono text-sm text-[#c4e39a]">
            Ends {formatShortDate(b.expiresOn)}
          </span>
        </section>
      ))}

      <StarRatings
        coins={profile.coins}
        progress={(['skillMoves', 'weakFoot'] as const).map((kind) =>
          starProgress(kind, profile[kind], ratingsBySlug),
        )}
      />

      {/* Attributes */}
      <section id="attributes" className="scroll-mt-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <SectionTitle className="text-4xl">
              Attributes <span className="text-muted-foreground">40</span>
            </SectionTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Complete drills to earn XP. A full bar raises the attribute by one point.
            </p>
          </div>
          <RatingLegend />
        </div>
        <AttributeDetails stats={stats} />
      </section>

      {/* Recent drills */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <SectionTitle>Recent drills</SectionTitle>
          <Link href="/training/history" className="text-sm text-primary hover:underline">
            Full history →
          </Link>
        </div>
        {history.completions.length === 0 ? (
          <p className="rounded-xl border border-dashed p-6 text-center text-muted-foreground">
            No drills yet.{' '}
            <Link href="/training" className="text-primary hover:underline">
              Pick your first one
            </Link>
            .
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[520px] border-collapse text-sm">
              <thead>
                <tr className="bg-panel text-left text-xs tracking-[0.08em] text-muted-foreground uppercase">
                  <th className="px-4 py-3 font-semibold">Drill</th>
                  <th className="px-4 py-3 font-semibold">Attribute</th>
                  <th className="px-4 py-3 text-right font-semibold">When</th>
                </tr>
              </thead>
              <tbody>
                {history.completions.map((c) => (
                  <tr key={c.id} className="border-t bg-card">
                    <td className="px-4 py-3 font-semibold">
                      <Link href={`/training/${c.drill.id}`} className="hover:text-primary">
                        {c.drill.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{c.attribute.name}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      <time dateTime={c.completedAt}>{when.format(new Date(c.completedAt))}</time>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
