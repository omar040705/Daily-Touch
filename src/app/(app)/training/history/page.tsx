import Link from 'next/link';
import { getDrillHistory } from '@/lib/drills/queries';
import { requirePageUserId } from '@/lib/drills/session';
import { HistoryList } from './history-list';

const PAGE_SIZE = 20;

export default async function DrillHistoryPage() {
  const userId = await requirePageUserId();
  const firstPage = await getDrillHistory(userId, { limit: PAGE_SIZE });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/training" className="text-sm text-muted-foreground hover:underline">
        ← All drills
      </Link>
      <h1 className="text-3xl font-bold tracking-tight">Training history</h1>
      <HistoryList initial={firstPage} pageSize={PAGE_SIZE} />
    </div>
  );
}
