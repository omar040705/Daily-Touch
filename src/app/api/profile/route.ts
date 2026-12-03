import { ApiError, requireProfile, withApi } from '@/lib/api';
import { getProfileDto } from '@/lib/profile/queries';

export const GET = withApi(async () => {
  const { userId } = await requireProfile();
  const dto = await getProfileDto(userId);
  if (!dto) throw new ApiError(404, 'not_found', 'Profile not found');
  return Response.json(dto);
});
