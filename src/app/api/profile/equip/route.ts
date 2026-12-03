import { parseBody, requireProfile, withApi } from '@/lib/api';
import { equipSchema } from '@/lib/cosmetics/schemas';
import { equipCosmetic } from '@/lib/cosmetics/service';

export const PATCH = withApi(async (req) => {
  const { userId } = await requireProfile();
  const { cosmeticId } = await parseBody(req, equipSchema);
  return Response.json(await equipCosmetic(userId, cosmeticId));
});
