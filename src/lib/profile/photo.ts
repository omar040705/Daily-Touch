// Pure avatar validation (no I/O), so it can be unit-tested. Rules: docs/decisions.md#storage.
import { AVATAR_MAX_BYTES } from '@/lib/constants';

export const AVATAR_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
} as const;

export type AvatarMimeType = keyof typeof AVATAR_TYPES;
export type AvatarExtension = (typeof AVATAR_TYPES)[AvatarMimeType];

export const PHOTO_ERRORS = {
  missing: 'Choose a photo to upload.',
  type: 'Photo must be a JPEG, PNG or WebP image.',
  size: `Photo must be ${AVATAR_MAX_BYTES / (1024 * 1024)} MB or smaller.`,
} as const;

export function isAvatarMimeType(type: string): type is AvatarMimeType {
  return Object.hasOwn(AVATAR_TYPES, type);
}

/**
 * The image type the file's first bytes say it is, or null. The browser's `type` comes from the
 * file name, so a renamed GIF would pass a MIME check alone.
 */
export function sniffImageType(bytes: Uint8Array): AvatarMimeType | null {
  const startsWith = (sig: number[], offset = 0) =>
    bytes.length >= offset + sig.length && sig.every((b, i) => bytes[offset + i] === b);

  if (startsWith([0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png';
  // "RIFF" <4-byte size> "WEBP"
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) {
    return 'image/webp';
  }
  return null;
}

export type PhotoCheck =
  { ok: true; mimeType: AvatarMimeType; ext: AvatarExtension } | { ok: false; message: string };

/** Checks a declared type and size, plus (when given) the file's leading bytes. */
export function checkPhoto(file: { type: string; size: number }, head?: Uint8Array): PhotoCheck {
  if (file.size === 0) return { ok: false, message: PHOTO_ERRORS.missing };
  if (!isAvatarMimeType(file.type)) return { ok: false, message: PHOTO_ERRORS.type };
  if (file.size > AVATAR_MAX_BYTES) return { ok: false, message: PHOTO_ERRORS.size };
  if (head && sniffImageType(head) !== file.type) return { ok: false, message: PHOTO_ERRORS.type };
  return { ok: true, mimeType: file.type, ext: AVATAR_TYPES[file.type] };
}

export function avatarPath(userId: string, ext: AvatarExtension): string {
  return `${userId}/avatar.${ext}`;
}
