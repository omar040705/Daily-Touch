import { z } from 'zod';
import { STAR_KINDS, type StarKind } from './rules';

/** `POST /api/profile/stars`. */
export const upgradeStarSchema = z.object({
  kind: z.enum(Object.keys(STAR_KINDS) as [StarKind, ...StarKind[]]),
});
