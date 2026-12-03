import { requireProfile, withApi } from '@/lib/api';
import { getAttributeStats } from '@/lib/profile/queries';

export const GET = withApi(async () => {
  const { userId } = await requireProfile();
  return Response.json(await getAttributeStats(userId));
});
