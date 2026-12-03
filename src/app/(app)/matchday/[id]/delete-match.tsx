'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export function DeleteMatch({ matchId }: { matchId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function remove() {
    setPending(true);
    try {
      const res = await fetch(`/api/matches/${matchId}`, { method: 'DELETE' });
      if (res.status === 204 || res.status === 404) {
        // 404: already gone (e.g. deleted in another tab), so the result is the same.
        toast.success('Match deleted');
        setOpen(false);
        router.push('/matchday');
        router.refresh();
        return;
      }
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const body = await res.json().catch(() => null);
      toast.error(body?.error?.message ?? 'Something went wrong. Try again.');
    } catch {
      toast.error('Could not reach the server. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="destructive" />}>Delete</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this match?</DialogTitle>
          <DialogDescription>
            This can&apos;t be undone. Any boost this match gave is removed straight away.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />} disabled={pending}>
            Cancel
          </DialogClose>
          <Button variant="destructive" onClick={remove} disabled={pending}>
            {pending ? 'Deleting…' : 'Delete match'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
