import { redirect } from 'next/navigation';

import { TeachOverview } from '@/features/tutoring/components/teach-overview';
import { getTeachPageService } from '@/features/tutoring/service/tutoring.service';
import { TEACH_APPLY_ROUTE } from '@/shared/const/routes.const';
import { auth } from '@/shared/lib/auth';

type SessionUser = { id?: string };

export default async function TeachPage() {
  const session = await auth();
  const userId = (session?.user as SessionUser | undefined)?.id ?? '';
  const data = await getTeachPageService(userId);
  if (!data) redirect(TEACH_APPLY_ROUTE);

  return <TeachOverview data={data} />;
}
