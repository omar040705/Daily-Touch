import { parseBody, requireProfile, withApi } from '@/lib/api';
import { upgradeStarSchema } from '@/lib/stars/schemas';
import { upgradeStar } from '@/lib/stars/service';

export const POST = withApi(async (req) => {
  const { userId } = await requireProfile();
  const { kind } = await parseBody(req, upgradeStarSchema);
  return Response.json(await upgradeStar(userId, kind));
});
