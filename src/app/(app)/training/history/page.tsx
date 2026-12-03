import { PageHeader } from '@/components/page-header';
import { getDrillHistory } from '@/lib/drills/queries';
import { requirePageUserId } from '@/lib/drills/session';
import { HistoryList } from './history-list';

const PAGE_SIZE = 20;

export default async function DrillHistoryPage() {
  const userId = await requirePageUserId();
  const firstPage = await getDrillHistory(userId, { limit: PAGE_SIZE });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        back={{ href: '/training', label: 'All drills' }}
        eyebrow="Training Ground"
        title="History"
        description="Every drill you've completed, newest first."
      />
      <HistoryList initial={firstPage} pageSize={PAGE_SIZE} />
    </div>
  );
}
