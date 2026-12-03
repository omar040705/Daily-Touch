import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { requireUser } from '@/lib/api';
import { getCardPreview, getLockerRoom } from '@/lib/cosmetics/queries';
import { LockerRoom } from './locker-room';

export default async function LockerRoomPage() {
  // The layout already redirects; this keeps the page safe on its own.
  const { userId } = await requireUser().catch(() => redirect('/login'));
  const [store, preview] = await Promise.all([getLockerRoom(userId), getCardPreview(userId)]);
  if (!store || !preview) redirect('/onboarding');

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Locker Room"
        title="Dress the card."
        description="Spend the coins you earn on card designs. Click any design to try it on your card first."
      />
      <LockerRoom
        preview={preview}
        coins={store.coins}
        equippedCosmeticId={store.equippedCosmeticId}
        cosmetics={store.cosmetics}
      />
    </div>
  );
}
