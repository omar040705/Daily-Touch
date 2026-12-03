import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ATTRIBUTES, BOOST_MULTIPLIER, CATEGORIES } from '@/lib/constants';
import { listDrills } from '@/lib/drills/queries';
import { difficultyFor } from '@/lib/drills/rules';
import { drillListQuerySchema, type DrillListQuery } from '@/lib/drills/schemas';
import { requirePageUserId } from '@/lib/drills/session';
import { cn } from '@/lib/utils';
import { AttributeFilter } from './attribute-filter';

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function filterHref(filters: DrillListQuery) {
  const qs = new URLSearchParams();
  if (filters.category) qs.set('category', filters.category);
  if (filters.attribute) qs.set('attribute', filters.attribute);
  const s = qs.toString();
  return s ? `/training?${s}` : '/training';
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

  const drills = await listDrills(userId, filters);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Training Ground</h1>
          <p className="mt-1 text-muted-foreground">
            Pick a drill, do it, then mark it complete to earn XP and coins.
          </p>
        </div>
        <Link href="/training/history" className={buttonVariants({ variant: 'outline' })}>
          History
        </Link>
      </div>

      <div className="space-y-3">
        <nav aria-label="Categories" className="flex flex-wrap gap-2">
          <Link
            href="/training"
            aria-current={!activeCategory ? 'page' : undefined}
            className={buttonVariants({
              variant: activeCategory ? 'outline' : 'default',
              size: 'sm',
            })}
          >
            All
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              href={filterHref({ category: c.slug })}
              aria-current={activeCategory?.id === c.id ? 'page' : undefined}
              className={buttonVariants({
                variant: activeCategory?.id === c.id ? 'default' : 'outline',
                size: 'sm',
              })}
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
        <p className="text-muted-foreground">No drills match this filter.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {drills.map((d) => {
            const difficulty = difficultyFor(d.points);
            return (
              <li key={d.id}>
                <Link
                  href={`/training/${d.id}`}
                  className="block h-full rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <Card
                    className={cn(
                      'h-full transition-colors hover:bg-muted/50',
                      d.boosted && 'ring-amber-400/60',
                    )}
                  >
                    <CardHeader>
                      <CardTitle>{d.name}</CardTitle>
                      <CardDescription>
                        {d.attribute.name} · {d.category.name}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="mt-auto flex flex-wrap items-center gap-2">
                      {difficulty && (
                        <Badge variant="secondary" className="capitalize">
                          {difficulty}
                        </Badge>
                      )}
                      <span className="text-sm font-medium">{d.points} XP</span>
                      <span className="text-sm text-muted-foreground">🪙 {d.coinReward}</span>
                      {d.boosted && (
                        <Badge className="bg-amber-400 text-black">
                          Boosted ×{BOOST_MULTIPLIER}
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
