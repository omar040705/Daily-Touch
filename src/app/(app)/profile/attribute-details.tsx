import { RatingBadge } from '@/components/rating';
import type { AttributeStats } from '@/lib/profile/queries';

/** Six category panels, every attribute with its rating badge and a thin XP bar. */
export function AttributeDetails({ stats }: { stats: AttributeStats }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
      {stats.categories.map((category) => (
        <section key={category.id} className="overflow-hidden rounded-2xl border bg-card">
          <header className="flex items-center justify-between gap-3 border-b bg-panel px-4 py-3">
            <div>
              <h3 className="font-display text-2xl leading-none font-extrabold uppercase">
                {category.name}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {category.attributes.length} attributes
              </p>
            </div>
            <RatingBadge value={category.rating} size="lg" />
          </header>
          <ul className="py-1.5">
            {category.attributes.map((a) => {
              const maxed = a.xpToNext === 0;
              const percent = maxed ? 100 : Math.min(100, Math.round((a.xp / a.xpToNext) * 100));
              return (
                <li
                  key={a.id}
                  className="grid grid-cols-[minmax(0,1fr)_44px] items-center gap-3 px-4 py-1.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-medium">{a.name}</span>
                      <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                        {maxed ? 'Max' : `${a.xp}/${a.xpToNext} XP`}
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`${a.name} XP`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={percent}
                      aria-valuetext={maxed ? 'Max rating' : `${a.xp} of ${a.xpToNext} XP`}
                      className="mt-1 h-1 overflow-hidden rounded-full bg-secondary"
                    >
                      <div className="h-full bg-[#7b8794]" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                  <RatingBadge value={a.rating} size="sm" className="w-11" />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
