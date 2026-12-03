import 'server-only';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { profiles } from '@/db/schema';
import { ApiError } from '@/lib/api';
import { AVATARS_BUCKET, signedAvatarUrl } from '@/lib/storage';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  CREST_ERRORS,
  PHOTO_ERRORS,
  avatarPath,
  checkPhoto,
  crestPath,
  type AvatarExtension,
  type ImageErrors,
} from './photo';

/** The two images a profile can have. Both live in the private avatars bucket. */
const IMAGES = {
  photo: { column: 'photoPath', field: 'photo', errors: PHOTO_ERRORS, path: avatarPath },
  crest: { column: 'crestPath', field: 'crest', errors: CREST_ERRORS, path: crestPath },
} as const satisfies Record<
  string,
  {
    column: 'photoPath' | 'crestPath';
    field: string;
    errors: ImageErrors;
    path: (userId: string, ext: AvatarExtension) => string;
  }
>;

type ImageKind = keyof typeof IMAGES;

function invalidImage(kind: ImageKind, message: string): ApiError {
  return new ApiError(400, 'validation_error', message, {
    fieldErrors: { [IMAGES[kind].field]: [message] },
  });
}

async function currentPath(userId: string, kind: ImageKind): Promise<string | null> {
  const [row] = await db
    .select({ path: profiles[IMAGES[kind].column] })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  if (!row) throw new ApiError(404, 'not_found', 'Profile not found');
  return row.path;
}

/**
 * Validates and stores a profile image at `avatars/{userId}/{avatar|crest}.{ext}`, points the
 * profile at it and returns a fresh signed URL. Throws 400 validation_error for a bad file.
 */
async function uploadImage(
  userId: string,
  kind: ImageKind,
  file: FormDataEntryValue | null,
): Promise<string> {
  const { errors, column } = IMAGES[kind];
  if (!(file instanceof Blob)) throw invalidImage(kind, errors.missing);

  // Check the declared type and size before reading the whole file into memory.
  const declared = checkPhoto(file, undefined, errors);
  if (!declared.ok) throw invalidImage(kind, declared.message);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const check = checkPhoto(
    { type: file.type, size: bytes.byteLength },
    bytes.subarray(0, 16),
    errors,
  );
  if (!check.ok) throw invalidImage(kind, check.message);

  const previous = await currentPath(userId, kind);
  const path = IMAGES[kind].path(userId, check.ext);
  const storage = createAdminClient().storage.from(AVATARS_BUCKET);
  const { error: uploadError } = await storage.upload(path, bytes, {
    contentType: check.mimeType,
    upsert: true,
    cacheControl: '60',
  });
  if (uploadError) throw uploadError;

  await db
    .update(profiles)
    .set({ [column]: path })
    .where(eq(profiles.id, userId));

  // Remove the previous file only after the profile points at the new one.
  if (previous && previous !== path) {
    const { error } = await storage.remove([previous]);
    if (error) console.error(`[profile] could not delete old ${kind}`, previous, error);
  }

  const url = await signedAvatarUrl(path);
  if (!url) throw new Error(`Could not sign the uploaded ${kind} URL`);
  return url;
}

export async function uploadPhoto(
  userId: string,
  photo: FormDataEntryValue | null,
): Promise<{ photoUrl: string }> {
  return { photoUrl: await uploadImage(userId, 'photo', photo) };
}

export async function uploadCrest(
  userId: string,
  crest: FormDataEntryValue | null,
): Promise<{ crestUrl: string }> {
  return { crestUrl: await uploadImage(userId, 'crest', crest) };
}

/** Removes the team crest, so the card shows the default emblem again. */
export async function removeCrest(userId: string): Promise<void> {
  const previous = await currentPath(userId, 'crest');
  if (!previous) return;
  await db.update(profiles).set({ crestPath: null }).where(eq(profiles.id, userId));
  const { error } = await createAdminClient().storage.from(AVATARS_BUCKET).remove([previous]);
  if (error) console.error('[profile] could not delete crest', previous, error);
}
