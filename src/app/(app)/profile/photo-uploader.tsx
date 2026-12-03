'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { AVATAR_TYPES, checkPhoto } from '@/lib/profile/photo';

const ACCEPT = Object.keys(AVATAR_TYPES).join(',');

export function PhotoUploader() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function upload(file: File) {
    // Same rules as the server, checked first so a bad file fails without an upload.
    const check = checkPhoto(file);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    setError(null);
    setPending(true);
    try {
      const form = new FormData();
      form.append('photo', file);
      const res = await fetch('/api/profile/photo', { method: 'PUT', body: form });
      if (res.ok) {
        toast.success('Photo updated');
        router.refresh();
        return;
      }
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const body = await res.json().catch(() => null);
      setError(body?.error?.message ?? 'Upload failed. Try again.');
    } catch {
      setError('Could not reach the server. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ''; // let the same file be picked again after an error
          if (file) void upload(file);
        }}
      />
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={() => inputRef.current?.click()}
      >
        {pending ? 'Uploading…' : 'Change photo'}
      </Button>
      <p
        role={error ? 'alert' : undefined}
        className={error ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}
      >
        {error ?? 'JPEG, PNG or WebP, up to 2 MB.'}
      </p>
    </div>
  );
}
