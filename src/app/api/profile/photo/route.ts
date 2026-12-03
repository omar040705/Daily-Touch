import { ApiError, requireProfile, withApi } from '@/lib/api';
import { PHOTO_ERRORS } from '@/lib/profile/photo';
import { uploadPhoto } from '@/lib/profile/service';

export const PUT = withApi(async (req) => {
  const { userId } = await requireProfile();
  const form = await req.formData().catch(() => {
    throw new ApiError(400, 'validation_error', PHOTO_ERRORS.missing);
  });
  return Response.json(await uploadPhoto(userId, form.get('photo')));
});
