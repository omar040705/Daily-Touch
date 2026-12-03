import { z } from 'zod';

const cosmeticId = z.uuid('Invalid cosmetic id');

/** `POST /api/cosmetics/purchase`. */
export const purchaseSchema = z.object({ cosmeticId });
export type PurchaseBody = z.infer<typeof purchaseSchema>;

/** `PATCH /api/profile/equip`. `null` unequips; the key itself is required. */
export const equipSchema = z.object({ cosmeticId: z.union([cosmeticId, z.null()]) });
export type EquipBody = z.infer<typeof equipSchema>;
