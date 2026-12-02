import { sql } from 'drizzle-orm';
import type { DbOrTx } from '@/db';
import { cosmetics, drills } from '@/db/schema';
import { ATTRIBUTES } from '@/lib/constants';
import { COSMETICS } from './cosmetics';
import { DRILLS } from './drills';

/** Upserts drills by name. */
export async function seedDrills(tx: DbOrTx) {
  if (DRILLS.length > 0) {
    const attrIds = new Map<string, number>(ATTRIBUTES.map((a) => [a.slug, a.id]));
    await tx
      .insert(drills)
      .values(
        DRILLS.map((d) => {
          const attributeId = attrIds.get(d.attributeSlug);
          if (attributeId === undefined) throw new Error(`Unknown attribute ${d.attributeSlug}`);
          return {
            name: d.name,
            attributeId,
            description: d.description,
            points: d.points,
            coinReward: d.coinReward,
          };
        }),
      )
      .onConflictDoUpdate({
        target: drills.name,
        set: {
          attributeId: sql`excluded.attribute_id`,
          description: sql`excluded.description`,
          points: sql`excluded.points`,
          coinReward: sql`excluded.coin_reward`,
        },
      });
  }
  console.log(`seed: ${DRILLS.length} drills`);
}

/** Upserts cosmetics by name. */
export async function seedCosmetics(tx: DbOrTx) {
  if (COSMETICS.length > 0) {
    await tx
      .insert(cosmetics)
      .values(COSMETICS)
      .onConflictDoUpdate({
        target: cosmetics.name,
        set: { priceCoins: sql`excluded.price_coins`, assetPath: sql`excluded.asset_path` },
      });
  }
  console.log(`seed: ${COSMETICS.length} cosmetics`);
}
