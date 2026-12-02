import { sql } from 'drizzle-orm';
import type { DbOrTx } from '@/db';
import { attributes, statCategories } from '@/db/schema';
import { ATTRIBUTES, CATEGORIES } from '@/lib/constants';

/** Upserts the 6 categories and 40 attributes from src/lib/constants.ts (fixed ids). */
export async function seedReference(tx: DbOrTx) {
  await tx
    .insert(statCategories)
    .values(CATEGORIES.map(({ id, slug, name }) => ({ id, slug, name })))
    .onConflictDoUpdate({
      target: statCategories.id,
      set: { slug: sql`excluded.slug`, name: sql`excluded.name` },
    });

  await tx
    .insert(attributes)
    .values(ATTRIBUTES.map(({ id, categoryId, slug, name }) => ({ id, categoryId, slug, name })))
    .onConflictDoUpdate({
      target: attributes.id,
      set: {
        categoryId: sql`excluded.category_id`,
        slug: sql`excluded.slug`,
        name: sql`excluded.name`,
      },
    });

  console.log(`seed: ${CATEGORIES.length} categories, ${ATTRIBUTES.length} attributes`);
}
