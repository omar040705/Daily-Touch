import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { uuidParam } from '@/lib/api/validation';
import { getDrillDetail } from '@/lib/drills/queries';
import { difficultyFor, xpWithMultiplier } from '@/lib/drills/rules';
import { requirePageUserId } from '@/lib/drills/session';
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

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/training" className="text-sm text-muted-foreground hover:underline">
        ← All drills
      </Link>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">{drill.name}</h1>
        <p className="mt-1 text-muted-foreground">
          {drill.attribute.name} · {drill.category.name}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>How to do it</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="leading-relaxed whitespace-pre-line">{drill.description}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Rewards</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {difficulty && (
              <Badge variant="secondary" className="capitalize">
                {difficulty}
              </Badge>
            )}
            {boostedXp !== null ? (
              <span className="font-medium">
                <s className="text-muted-foreground">{drill.points}</s> {boostedXp} XP{' '}
                {drill.attribute.name}
              </span>
            ) : (
              <span className="font-medium">
                {drill.points} XP {drill.attribute.name}
              </span>
            )}
            <span className="text-muted-foreground">🪙 {drill.coinReward} coins</span>
          </div>
          {activeBoost && (
            <p className="text-sm">
              <Badge className="bg-amber-400 text-black">Boosted ×{activeBoost.multiplier}</Badge>{' '}
              {drill.category.name} drills give extra XP until {activeBoost.expiresOn}, thanks to a
              recent match. Coins aren&apos;t boosted.
            </p>
          )}
        </CardContent>
      </Card>

      <CompletePanel
        drillId={drill.id}
        attributeName={drill.attribute.name}
        completionsToday={completionsToday}
        dailyLimit={dailyLimit}
      />
    </div>
  );
}
