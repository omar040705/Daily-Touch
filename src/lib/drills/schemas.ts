import { z } from 'zod';
import { ATTRIBUTES, CATEGORIES } from '@/lib/constants';

const categorySlugs = CATEGORIES.map((c) => c.slug) as [
  (typeof CATEGORIES)[number]['slug'],
  ...(typeof CATEGORIES)[number]['slug'][],
];
const attributeSlugs = ATTRIBUTES.map((a) => a.slug) as [
  (typeof ATTRIBUTES)[number]['slug'],
  ...(typeof ATTRIBUTES)[number]['slug'][],
];

export const categorySlugSchema = z.enum(categorySlugs);
export const attributeSlugSchema = z.enum(attributeSlugs);

/** `GET /api/drills?category=&attribute=`: both optional, combined with AND. */
export const drillListQuerySchema = z.object({
  category: categorySlugSchema.optional(),
  attribute: attributeSlugSchema.optional(),
});
export type DrillListQuery = z.infer<typeof drillListQuerySchema>;

/** `GET /api/drills/history?limit=&before=`. `before` is an ISO timestamp from `nextBefore`. */
export const drillHistoryQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  before: z.iso.datetime({ offset: true }).optional(),
});
export type DrillHistoryQuery = z.infer<typeof drillHistoryQuerySchema>;
