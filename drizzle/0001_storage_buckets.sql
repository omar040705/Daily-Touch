-- Storage buckets (docs/decisions.md#storage). Idempotent.
-- avatars: private, read through signed URLs; jpeg/png/webp up to 2 MB.
-- cosmetics: public card frames.
-- No storage policies: the app reads and writes these with the service-role key only.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('avatars', 'avatars', false, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;
--> statement-breakpoint
INSERT INTO storage.buckets (id, name, public)
VALUES ('cosmetics', 'cosmetics', true)
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;
