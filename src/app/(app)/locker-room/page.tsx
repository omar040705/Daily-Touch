import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/api';
import { getCardPreview, getLockerRoom } from '@/lib/cosmetics/queries';
import { LockerRoom } from './locker-room';

export default async function LockerRoomPage() {
  // The layout already redirects; this keeps the page safe on its own.
  const { userId } = await requireUser().catch(() => redirect('/login'));
  const [store, preview] = await Promise.all([getLockerRoom(userId), getCardPreview(userId)]);
  if (!store || !preview) redirect('/onboarding');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Locker Room</h1>
        <p className="mt-1 text-muted-foreground">
          Spend the coins you earn on card frames. Click any frame to try it on your card first.
        </p>
      </div>
      <LockerRoom
        preview={preview}
        coins={store.coins}
        equippedCosmeticId={store.equippedCosmeticId}
        cosmetics={store.cosmetics}
      />
    </div>
  );
}
