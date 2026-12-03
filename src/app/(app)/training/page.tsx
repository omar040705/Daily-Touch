import Link from 'next/link';
import { BoostChip, Coins } from '@/components/coins';
import { PageHeader } from '@/components/page-header';
import { buttonVariants } from '@/components/ui/button';
import { db } from '@/db';
import { getActiveBoosts } from '@/lib/boosts';
import { ATTRIBUTES, BOOST_MULTIPLIER, CATEGORIES } from '@/lib/constants';
import { listDrills } from '@/lib/drills/queries';
import { difficultyFor, xpWithMultiplier } from '@/lib/drills/rules';
import { drillListQuerySchema, type DrillListQuery } from '@/lib/drills/schemas';
import { requirePageUserId } from '@/lib/drills/session';
import { categoryName, formatShortDate } from '@/lib/matches/rules';
import { cn } from '@/lib/utils';
import { AttributeFilter } from './attribute-filter';

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const DIFFICULTY_CLASS = {
  easy: 'bg-[#1f3a2a] text-[#8fe0ae]',
  medium: 'bg-[#3a3219] text-[#f2d675]',
  hard: 'bg-[#3d1e1c] text-[#ff9e8f]',
} as const;

function filterHref(filters: DrillListQuery) {
  const qs = new URLSearchParams();
  if (filters.category) qs.set('category', filters.category);
  if (filters.attribute) qs.set('attribute', filters.attribute);
  const s = qs.toString();
  return s ? `/training?${s}` : '/training';
}

function chipClass(active: boolean) {
  return cn(
    'inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors',
    active
      ? 'border-primary bg-primary text-primary-foreground'
      : 'border-input text-muted-foreground hover:border-foreground/40 hover:text-foreground',
  );
}

export default async function TrainingPage(props: PageProps<'/training'>) {
  const userId = await requirePageUserId();
  const sp = await props.searchParams;

  // Unknown slugs in the URL fall back to "all" here (the API answers 400 instead).
  const parsed = drillListQuerySchema.safeParse({
    category: first(sp.category),
    attribute: first(sp.attribute),
  });
  const filters: DrillListQuery = parsed.success ? parsed.data : {};
  // An attribute picked on its own implies its category, so the right tab is highlighted.
  const attribute = ATTRIBUTES.find((a) => a.slug === filters.attribute);
  const activeCategory =
    CATEGORIES.find((c) => c.slug === filters.category) ??
    CATEGORIES.find((c) => c.id === attribute?.categoryId);

  const [drills, boosts] = await Promise.all([
    listDrills(userId, filters),
    getActiveBoosts(db, userId),
  ]);

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Training Ground"
        title={
          <>
            Pick a drill.
            <br />
            Move a number.
          </>
        }
        description="Do the drill, then mark it complete to earn XP for its attribute and coins."
        actions={
          <Link
            href="/training/history"
            className={buttonVariants({ variant: 'outline', size: 'lg' })}
          >
            History
          </Link>
        }
      />

      {boosts.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-[#3a4a1c] bg-boost px-4 py-3 text-sm">
          <BoostChip multiplier={BOOST_MULTIPLIER} />
          <span>
            {boosts
              .map((b) => `${categoryName(b.categorySlug)} until ${formatShortDate(b.expiresOn)}`)
              .join(' · ')}
            . Coins aren&apos;t boosted.
          </span>
        </div>
      )}

      <div className="space-y-3">
        <nav aria-label="Categories" className="flex flex-wrap gap-2">
          <Link
            href="/training"
            aria-current={!activeCategory ? 'page' : undefined}
            className={chipClass(!activeCategory)}
          >
            All drills
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              href={filterHref({ category: c.slug })}
              aria-current={activeCategory?.id === c.id ? 'page' : undefined}
              className={chipClass(activeCategory?.id === c.id)}
            >
              {c.name}
            </Link>
          ))}
        </nav>
        {activeCategory && (
          <AttributeFilter
            categorySlug={activeCategory.slug}
            attributes={ATTRIBUTES.filter((a) => a.categoryId === activeCategory.id).map((a) => ({
              slug: a.slug,
              name: a.name,
            }))}
            value={filters.attribute ?? null}
          />
        )}
      </div>

      {drills.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
          No drills match this filter.
        </p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-4">
          {drills.map((d) => {
            const difficulty = difficultyFor(d.points);
            const label = CATEGORIES.find((c) => c.id === d.category.id)?.label ?? d.category.name;
            return (
              <li key={d.id}>
                <Link
                  href={`/training/${d.id}`}
                  className={cn(
                    'group flex h-full flex-col gap-3 rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/30 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                    d.boosted && 'border-[#3a4a1c]',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold tracking-[0.1em] text-muted-foreground">
                      {label}
                      {d.boosted && <span className="text-primary"> · BOOSTED</span>}
                    </span>
                    {difficulty && (
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-xs font-bold capitalize',
                          DIFFICULTY_CLASS[difficulty],
                        )}
                      >
                        {difficulty}
                      </span>
                    )}
                  </div>
                  <h2 className="font-display text-[28px] leading-none font-extrabold uppercase group-hover:text-primary">
                    {d.name}
                  </h2>
                  <p className="text-sm text-muted-foreground">{d.attribute.name}</p>
                  <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {d.description}
                  </p>
                  <div className="flex items-center justify-between gap-3 border-t pt-3 font-mono text-sm">
                    <span className="flex gap-3">
                      <span className="text-primary">
                        +{d.boosted ? xpWithMultiplier(d.points, BOOST_MULTIPLIER) : d.points} XP
                      </span>
                      <Coins amount={d.coinReward} sign className="text-gold" />
                    </span>
                    <span className="font-sans text-sm font-semibold text-foreground">Open →</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
