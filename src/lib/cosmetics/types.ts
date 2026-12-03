// Response shapes for the Locker Room routes (docs/api.md#locker-room-t7). Safe for client code.
import type { PlayerCardProps } from '@/components/player-card';

export type CosmeticDto = { id: string; name: string; priceCoins: number; assetUrl: string };
export type StoreCosmeticDto = CosmeticDto & { owned: boolean };

export type LockerRoomDto = {
  coins: number;
  equippedCosmeticId: string | null;
  cosmetics: StoreCosmeticDto[];
};

/** Everything the preview card needs except the frame, which the page picks. */
export type CardPreview = Omit<PlayerCardProps, 'frameUrl' | 'size'>;

export type PurchaseResult = { cosmeticId: string; coins: number };
export type EquipResult = { equippedCosmeticId: string | null };
