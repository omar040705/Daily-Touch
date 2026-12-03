import 'server-only';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { profiles } from '@/db/schema';
import { ApiError } from '@/lib/api';
import { AVATARS_BUCKET, signedAvatarUrl } from '@/lib/storage';
import { createAdminClient } from '@/lib/supabase/admin';
import { PHOTO_ERRORS, avatarPath, checkPhoto } from './photo';

function invalidPhoto(message: string): ApiError {
  return new ApiError(400, 'validation_error', message, { fieldErrors: { photo: [message] } });
}

/**
 * Validates and stores the user's avatar at `avatars/{userId}/avatar.{ext}`, points the profile
 * at it and returns a fresh signed URL. Throws 400 validation_error for a bad file.
 */
export async function uploadPhoto(
  userId: string,
  photo: FormDataEntryValue | null,
): Promise<{ photoUrl: string }> {
  if (!(photo instanceof Blob)) throw invalidPhoto(PHOTO_ERRORS.missing);

  // Check the declared type and size before reading the whole file into memory.
  const declared = checkPhoto(photo);
  if (!declared.ok) throw invalidPhoto(declared.message);

  const bytes = new Uint8Array(await photo.arrayBuffer());
  const check = checkPhoto({ type: photo.type, size: bytes.byteLength }, bytes.subarray(0, 16));
  if (!check.ok) throw invalidPhoto(check.message);

  const [current] = await db
    .select({ photoPath: profiles.photoPath })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  if (!current) throw new ApiError(404, 'not_found', 'Profile not found');

  const path = avatarPath(userId, check.ext);
  const storage = createAdminClient().storage.from(AVATARS_BUCKET);
  const { error: uploadError } = await storage.upload(path, bytes, {
    contentType: check.mimeType,
    upsert: true,
    cacheControl: '60',
  });
  if (uploadError) throw uploadError;

  await db.update(profiles).set({ photoPath: path }).where(eq(profiles.id, userId));

  // Remove the previous file only after the profile points at the new one.
  if (current.photoPath && current.photoPath !== path) {
    const { error } = await storage.remove([current.photoPath]);
    if (error) console.error('[profile] could not delete old avatar', current.photoPath, error);
  }

  const photoUrl = await signedAvatarUrl(path);
  if (!photoUrl) throw new Error('Could not sign the uploaded avatar URL');
  return { photoUrl };
}
