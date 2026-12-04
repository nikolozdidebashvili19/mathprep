import { notFound } from 'next/navigation';

import { UpgradePrompt } from '@/features/billing/components/upgrade-prompt';
import { DiagnosticSession } from '@/features/diagnostic/components/diagnostic-session';
import { startDiagnosticService } from '@/features/diagnostic/service/diagnostic.service';
import { isPlanLimitCode } from '@/shared/const/billing.const';
import { DIAGNOSTIC_ROUTE } from '@/shared/const/routes.const';
import { auth } from '@/shared/lib/auth';

type SessionUser = { id?: string };

export default async function DiagnosticSessionPage({ params }: { params: Promise<{ examCode: string }> }) {
  const { examCode } = await params;
  const session = await auth();
  const userId = (session?.user as SessionUser | undefined)?.id;
  if (!userId) notFound();

  const { data } = await startDiagnosticService(userId, examCode);
  if ('error' in data) {
    if (isPlanLimitCode(data.error)) return <UpgradePrompt limit={data.error} backHref={DIAGNOSTIC_ROUTE} />;
    notFound();
  }

  return <DiagnosticSession initialSession={data} />;
}
