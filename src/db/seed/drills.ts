// Drill catalog. Owned by T4: fill this array (at least 2 drills per attribute, see
// docs/decisions.md#drills). The seed upserts by name.
import type { AttributeSlug } from '@/lib/constants';

export const DRILLS: {
  name: string;
  attributeSlug: AttributeSlug;
  description: string;
  points: number;
  coinReward: number;
}[] = [];
