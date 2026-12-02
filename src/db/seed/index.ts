// npm run db:seed. Idempotent upserts of the reference data and catalogs.
import '../load-env';
import { closeDb, db } from '@/db';
import { seedCosmetics, seedDrills } from './catalog';
import { seedReference } from './reference';

async function main() {
  await db.transaction(async (tx) => {
    await seedReference(tx);
    await seedDrills(tx);
    await seedCosmetics(tx);
  });
}

main()
  .then(() => console.log('seed: done'))
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
