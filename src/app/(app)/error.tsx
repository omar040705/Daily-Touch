'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';

/** Error boundary for every (app) page. The nav stays usable, so the player can move on. */
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-2xl font-bold tracking-tight">Something went wrong</h1>
      <p className="text-muted-foreground">
        This page couldn&apos;t load. Your progress is saved. Try again, or go back to your card.
      </p>
      {error.digest && (
        <p className="font-mono text-xs text-muted-foreground">Error ref: {error.digest}</p>
      )}
      <div className="flex gap-2">
        <Button onClick={reset}>Try again</Button>
        <Link href="/profile" className={buttonVariants({ variant: 'outline' })}>
          Go to profile
        </Link>
      </div>
    </div>
  );
}
