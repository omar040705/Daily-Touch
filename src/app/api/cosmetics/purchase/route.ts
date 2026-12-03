import { parseBody, requireProfile, withApi } from '@/lib/api';
import { purchaseSchema } from '@/lib/cosmetics/schemas';
import { purchaseCosmetic } from '@/lib/cosmetics/service';

export const POST = withApi(async (req) => {
  const { userId } = await requireProfile();
  const { cosmeticId } = await parseBody(req, purchaseSchema);
  return Response.json(await purchaseCosmetic(userId, cosmeticId), { status: 201 });
});
