import { ApiError, requireProfile, withApi } from '@/lib/api';
import { getLockerRoom } from '@/lib/cosmetics/queries';

export const GET = withApi(async () => {
  const { userId } = await requireProfile();
  const store = await getLockerRoom(userId);
  if (!store) throw new ApiError(403, 'onboarding_required', 'Finish onboarding first');
  return Response.json(store);
});
