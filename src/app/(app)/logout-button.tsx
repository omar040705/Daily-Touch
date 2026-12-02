'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (!res.ok) throw new Error(`Logout failed (${res.status})`);
      router.push('/login');
      router.refresh();
    } catch {
      toast.error('Could not log out. Try again.');
      setPending(false);
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={logout} disabled={pending}>
      Log out
    </Button>
  );
}
