import { redirect } from 'next/navigation';

import { UpgradePrompt } from '@/features/billing/components/upgrade-prompt';
import { PracticeSession } from '@/features/course/components/practice-session';
import { startTodayPracticeService } from '@/features/course/service/practice.service';
import { isPlanLimitCode } from '@/shared/const/billing.const';
import { COURSE_ROUTE } from '@/shared/const/routes.const';
import { auth } from '@/shared/lib/auth';

type SessionUser = { id?: string };

export default async function PracticeTodayPage() {
  const session = await auth();
  const userId = (session?.user as SessionUser | undefined)?.id ?? '';

  const { data } = await startTodayPracticeService(userId);
  if ('error' in data) {
    if (isPlanLimitCode(data.error)) return <UpgradePrompt limit={data.error} backHref={COURSE_ROUTE} />;
    redirect(COURSE_ROUTE);
  }

  return <PracticeSession initialView={data} />;
}
