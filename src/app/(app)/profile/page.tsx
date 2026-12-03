import { redirect } from 'next/navigation';
import { PlayerCard } from '@/components/player-card';
import { requireUser } from '@/lib/api';
import { POSITIONS } from '@/lib/constants';
import { getAttributeStats, getProfileDto } from '@/lib/profile/queries';
import { AttributeDetails } from './attribute-details';
import { PhotoUploader } from './photo-uploader';

export default async function ProfilePage() {
  // The layout already redirects; this keeps the page safe on its own.
  const { userId } = await requireUser().catch(() => redirect('/login'));
  const [dto, stats] = await Promise.all([getProfileDto(userId), getAttributeStats(userId)]);
  if (!dto) redirect('/onboarding');

  const { profile, categories } = dto;
  const positionLabel = POSITIONS.find((p) => p.value === profile.position)?.label;

  return (
    <div className="space-y-10">
      <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-start">
        <PlayerCard
          username={profile.username}
          position={profile.position}
          overall={profile.overall}
          photoUrl={profile.photoUrl}
          categories={categories}
          frameUrl={profile.equippedCosmetic?.assetUrl ?? null}
          size="lg"
        />
        <div className="w-full max-w-sm space-y-6">
          <div>
            <h1 className="text-2xl font-bold">{profile.username}</h1>
            <p className="text-muted-foreground">
              {positionLabel} · {profile.overall} overall
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border p-3">
              <dt className="text-sm text-muted-foreground">Coins</dt>
              <dd className="text-xl font-semibold tabular-nums">🪙 {profile.coins}</dd>
            </div>
            <div className="rounded-xl border p-3">
              <dt className="text-sm text-muted-foreground">Card frame</dt>
              <dd className="truncate text-xl font-semibold">
                {profile.equippedCosmetic?.name ?? 'Default'}
              </dd>
            </div>
          </dl>
          <PhotoUploader />
          <a href="#attributes" className="inline-block text-sm font-medium hover:underline">
            View attribute details ↓
          </a>
        </div>
      </div>

      <section id="attributes" className="scroll-mt-6 space-y-4">
        <div>
          <h2 className="text-xl font-bold">Attributes</h2>
          <p className="text-sm text-muted-foreground">
            Complete drills to earn XP. A full bar raises the attribute by one point.
          </p>
        </div>
        <AttributeDetails stats={stats} />
      </section>
    </div>
  );
}
