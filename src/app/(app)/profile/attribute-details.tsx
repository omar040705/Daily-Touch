import { Progress, ProgressLabel } from '@/components/ui/progress';
import type { AttributeStats } from '@/lib/profile/queries';

export function AttributeDetails({ stats }: { stats: AttributeStats }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stats.categories.map((category) => (
        <section key={category.id} className="rounded-xl border p-4">
          <h3 className="flex items-baseline justify-between font-semibold">
            {category.name}
            <span className="text-2xl font-black tabular-nums">{category.rating}</span>
          </h3>
          <ul className="mt-3 space-y-3">
            {category.attributes.map((a) => {
              const maxed = a.xpToNext === 0;
              const percent = maxed ? 100 : Math.min(100, Math.round((a.xp / a.xpToNext) * 100));
              return (
                <li key={a.id}>
                  <Progress
                    value={percent}
                    aria-valuetext={maxed ? 'Max rating' : `${a.xp} of ${a.xpToNext} XP`}
                    className="gap-1"
                  >
                    <ProgressLabel className="font-normal">{a.name}</ProgressLabel>
                    <span className="ml-auto text-sm font-semibold tabular-nums">{a.rating}</span>
                  </Progress>
                  <p className="mt-0.5 text-right text-xs text-muted-foreground tabular-nums">
                    {maxed ? 'Max' : `${a.xp} / ${a.xpToNext} XP`}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
