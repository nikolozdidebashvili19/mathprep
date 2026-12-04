import { notFound } from 'next/navigation';

import { UpgradePrompt } from '@/features/billing/components/upgrade-prompt';
import { QuickCheckSession } from '@/features/diagnostic/components/quick-check-session';
import { startQuickCheckService } from '@/features/diagnostic/service/quick-check.service';
import { isPlanLimitCode } from '@/shared/const/billing.const';
import { DIAGNOSTIC_ROUTE } from '@/shared/const/routes.const';
import { auth } from '@/shared/lib/auth';

type SessionUser = { id?: string };

export default async function QuickCheckPage() {
  const session = await auth();
  const userId = (session?.user as SessionUser | undefined)?.id;
  if (!userId) notFound();

  const { data } = await startQuickCheckService(userId);
  if ('error' in data) {
    if (isPlanLimitCode(data.error)) return <UpgradePrompt limit={data.error} backHref={DIAGNOSTIC_ROUTE} />;
    notFound();
  }

  return <QuickCheckSession initialView={data} />;
}
