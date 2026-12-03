import 'server-only';
import { and, asc, count, desc, eq, gte, sql, type SQL } from 'drizzle-orm';
import { db, type DbOrTx } from '@/db';
import { attributes, drillCompletions, drills, statCategories } from '@/db/schema';
import { getActiveBoosts, type ActiveBoost } from '@/lib/boosts';
import { DRILL_DAILY_LIMIT, type CategorySlug } from '@/lib/constants';
import { startOfToday } from '@/lib/dates';
import type { DrillHistoryQuery, DrillListQuery } from './schemas';
import type { DrillDetailDto, DrillDto, DrillHistoryPage } from './types';

/** Columns for a drill joined with its attribute and category. */
const drillColumns = {
  id: drills.id,
  name: drills.name,
  description: drills.description,
  points: drills.points,
  coinReward: drills.coinReward,
  attributeId: attributes.id,
  attributeSlug: attributes.slug,
  attributeName: attributes.name,
  categoryId: statCategories.id,
  categorySlug: statCategories.slug,
  categoryName: statCategories.name,
};

export type DrillRow = {
  id: string;
  name: string;
  description: string;
  points: number;
  coinReward: number;
  attributeId: number;
  attributeSlug: string;
  attributeName: string;
  categoryId: number;
  categorySlug: string;
  categoryName: string;
};

function drillsWithJoins(tx: DbOrTx) {
  return tx
    .select(drillColumns)
    .from(drills)
    .innerJoin(attributes, eq(drills.attributeId, attributes.id))
    .innerJoin(statCategories, eq(attributes.categoryId, statCategories.id));
}

export function toDrillDto(row: DrillRow, boosts: ActiveBoost[]): DrillDto {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    points: row.points,
    coinReward: row.coinReward,
    attribute: { id: row.attributeId, slug: row.attributeSlug, name: row.attributeName },
    category: {
      id: row.categoryId,
      slug: row.categorySlug as CategorySlug,
      name: row.categoryName,
    },
    boosted: boosts.some((b) => b.categoryId === row.categoryId),
  };
}

/** A drill with its attribute and category, or null. `id` must already be a valid uuid. */
export async function findDrill(tx: DbOrTx, id: string): Promise<DrillRow | null> {
  const [row] = await drillsWithJoins(tx).where(eq(drills.id, id)).limit(1);
  return row ?? null;
}

/** How many times the user completed this drill since midnight in the app time zone. */
export async function countCompletionsToday(
  tx: DbOrTx,
  userId: string,
  drillId: string,
): Promise<number> {
  const [row] = await tx
    .select({ n: count() })
    .from(drillCompletions)
    .where(
      and(
        eq(drillCompletions.userId, userId),
        eq(drillCompletions.drillId, drillId),
        gte(drillCompletions.completedAt, startOfToday()),
      ),
    );
  return row?.n ?? 0;
}

/** The catalog, optionally filtered, sorted by category id, attribute id, then name. */
export async function listDrills(userId: string, filters: DrillListQuery): Promise<DrillDto[]> {
  const where: SQL[] = [];
  if (filters.category) where.push(eq(statCategories.slug, filters.category));
  if (filters.attribute) where.push(eq(attributes.slug, filters.attribute));

  const [rows, boosts] = await Promise.all([
    drillsWithJoins(db)
      .where(and(...where))
      .orderBy(asc(statCategories.id), asc(attributes.id), asc(drills.name)),
    getActiveBoosts(db, userId),
  ]);
  return rows.map((r) => toDrillDto(r, boosts));
}

/** One drill with today's completion count and the active boost for its category, or null. */
export async function getDrillDetail(userId: string, id: string): Promise<DrillDetailDto | null> {
  const row = await findDrill(db, id);
  if (!row) return null;
  const [completionsToday, boosts] = await Promise.all([
    countCompletionsToday(db, userId, id),
    getActiveBoosts(db, userId),
  ]);
  return {
    drill: toDrillDto(row, boosts),
    completionsToday,
    dailyLimit: DRILL_DAILY_LIMIT,
    activeBoost: boosts.find((b) => b.categoryId === row.categoryId) ?? null,
  };
}

// Full microsecond precision, so a `before` cursor never skips a row that shares its millisecond.
const completedAtIso = sql<string>`to_char(${drillCompletions.completedAt} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`;

/** The user's completions, newest first. Pass `nextBefore` back as `before` for the next page. */
export async function getDrillHistory(
  userId: string,
  { limit, before }: DrillHistoryQuery,
): Promise<DrillHistoryPage> {
  const rows = await db
    .select({
      id: drillCompletions.id,
      completedAt: completedAtIso,
      drillId: drills.id,
      drillName: drills.name,
      attributeId: attributes.id,
      attributeSlug: attributes.slug,
      attributeName: attributes.name,
    })
    .from(drillCompletions)
    .innerJoin(drills, eq(drillCompletions.drillId, drills.id))
    .innerJoin(attributes, eq(drills.attributeId, attributes.id))
    .where(
      and(
        eq(drillCompletions.userId, userId),
        before ? sql`${drillCompletions.completedAt} < ${before}::timestamptz` : undefined,
      ),
    )
    .orderBy(desc(drillCompletions.completedAt), desc(drillCompletions.id))
    .limit(limit + 1); // one extra row tells us whether there's another page

  const page = rows.slice(0, limit);
  return {
    completions: page.map((r) => ({
      id: r.id,
      completedAt: r.completedAt,
      drill: { id: r.drillId, name: r.drillName },
      attribute: { id: r.attributeId, slug: r.attributeSlug, name: r.attributeName },
    })),
    nextBefore: rows.length > limit ? page[page.length - 1].completedAt : null,
  };
}
