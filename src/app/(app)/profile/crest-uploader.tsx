'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { AVATAR_TYPES, CREST_ERRORS, checkPhoto } from '@/lib/profile/photo';

const ACCEPT = Object.keys(AVATAR_TYPES).join(',');

/** Upload or remove the team crest shown on the card. */
export function CrestUploader({ hasCrest }: { hasCrest: boolean }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function send(init: RequestInit, success: string) {
    setError(null);
    setPending(true);
    try {
      const res = await fetch('/api/profile/crest', init);
      if (res.ok) {
        toast.success(success);
        router.refresh();
        return;
      }
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const body = await res.json().catch(() => null);
      setError(body?.error?.message ?? 'Something went wrong. Try again.');
    } catch {
      setError('Could not reach the server. Try again.');
    } finally {
      setPending(false);
    }
  }

  function upload(file: File) {
    // Same rules as the server, checked first so a bad file fails without an upload.
    const check = checkPhoto(file, undefined, CREST_ERRORS);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    const form = new FormData();
    form.append('crest', file);
    void send({ method: 'PUT', body: form }, 'Crest updated');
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
          if (file) upload(file);
        }}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => inputRef.current?.click()}
        >
          {pending ? 'Saving…' : hasCrest ? 'Change team crest' : 'Add team crest'}
        </Button>
        {hasCrest && (
          <Button
            type="button"
            variant="ghost"
            disabled={pending}
            onClick={() => void send({ method: 'DELETE' }, 'Crest removed')}
          >
            Remove
          </Button>
        )}
      </div>
      <p
        role={error ? 'alert' : undefined}
        className={error ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}
      >
        {error ?? 'Your club badge. PNG with a transparent background looks best.'}
      </p>
    </div>
  );
}
