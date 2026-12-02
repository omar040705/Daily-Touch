import 'server-only';
import { createAdminClient } from './supabase/admin';

export const AVATARS_BUCKET = 'avatars';
export const COSMETICS_BUCKET = 'cosmetics';
const SIGNED_URL_SECONDS = 60 * 60;

/** A 1-hour signed URL for an object in the private avatars bucket, or null. */
export async function signedAvatarUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await createAdminClient()
    .storage.from(AVATARS_BUCKET)
    .createSignedUrl(path, SIGNED_URL_SECONDS);
  if (error) {
    console.error('[storage] signedAvatarUrl failed', path, error);
    return null;
  }
  return data.signedUrl;
}

/** The public URL of an object in the public cosmetics bucket, e.g. `frames/gold.svg`. */
export function cosmeticPublicUrl(assetPath: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/$/, '');
  const encoded = assetPath.split('/').map(encodeURIComponent).join('/');
  return `${base}/storage/v1/object/public/${COSMETICS_BUCKET}/${encoded}`;
}
