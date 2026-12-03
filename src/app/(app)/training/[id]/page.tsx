import { notFound } from 'next/navigation';
import { BoostChip, Coins } from '@/components/coins';
import { PageHeader, SectionTitle } from '@/components/page-header';
import { uuidParam } from '@/lib/api/validation';
import { CATEGORIES } from '@/lib/constants';
import { getDrillDetail } from '@/lib/drills/queries';
import { difficultyFor, xpWithMultiplier } from '@/lib/drills/rules';
import { requirePageUserId } from '@/lib/drills/session';
import { formatShortDate } from '@/lib/matches/rules';
import { CompletePanel } from './complete-panel';

export default async function DrillPage(props: PageProps<'/training/[id]'>) {
  const userId = await requirePageUserId();
  const { id } = await props.params;
  if (!uuidParam.safeParse(id).success) notFound();
  const detail = await getDrillDetail(userId, id);
  if (!detail) notFound();

  const { drill, completionsToday, dailyLimit, activeBoost } = detail;
  const difficulty = difficultyFor(drill.points);
  const boostedXp = activeBoost ? xpWithMultiplier(drill.points, activeBoost.multiplier) : null;
  const label = CATEGORIES.find((c) => c.id === drill.category.id)?.label ?? drill.category.name;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        back={{ href: '/training', label: 'All drills' }}
        eyebrow={`${label} · ${drill.attribute.name}`}
        title={drill.name}
      />

      <section className="rounded-2xl border bg-card p-6">
        <SectionTitle className="text-2xl">How to do it</SectionTitle>
        <p className="mt-3 leading-relaxed whitespace-pre-line text-[#c8cfd8]">
          {drill.description}
        </p>
      </section>

      <section className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-3">
        <div className="bg-card p-5">
          <p className="text-xs text-muted-foreground">Difficulty</p>
          <p className="mt-1 font-display text-3xl font-black uppercase">{difficulty ?? '—'}</p>
        </div>
        <div className="bg-card p-5">
          <p className="text-xs text-muted-foreground">XP to {drill.attribute.name}</p>
          <p className="mt-1 font-display text-3xl font-black text-primary">
            {boostedXp !== null ? (
              <>
                <s className="mr-2 text-xl text-muted-foreground">{drill.points}</s>+{boostedXp}
              </>
            ) : (
              <>+{drill.points}</>
            )}
          </p>
        </div>
        <div className="bg-card p-5">
          <p className="text-xs text-muted-foreground">Coins</p>
          <p className="mt-1 font-display text-3xl font-black">
            <Coins amount={drill.coinReward} sign className="font-display" />
          </p>
        </div>
      </section>

      {activeBoost && (
        <p className="flex flex-wrap items-center gap-3 rounded-xl border border-[#3a4a1c] bg-boost px-4 py-3 text-sm">
          <BoostChip multiplier={activeBoost.multiplier} />
          {drill.category.name} drills give extra XP until {formatShortDate(activeBoost.expiresOn)},
          thanks to a recent match. Coins aren&apos;t boosted.
        </p>
      )}

      <CompletePanel
        drillId={drill.id}
        attributeName={drill.attribute.name}
        completionsToday={completionsToday}
        dailyLimit={dailyLimit}
      />
    </div>
  );
}
