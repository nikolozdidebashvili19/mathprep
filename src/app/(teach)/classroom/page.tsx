import { redirect } from 'next/navigation';

import { ClassroomOverview } from '@/features/classroom/components/classroom-overview';
import { getClassroomService } from '@/features/classroom/service/classroom.service';
import { CLASSROOM_SETUP_ROUTE } from '@/shared/const/routes.const';
import { auth } from '@/shared/lib/auth';

type SessionUser = { id?: string };

export default async function ClassroomPage() {
  const session = await auth();
  const userId = (session?.user as SessionUser | undefined)?.id ?? '';
  const classroom = await getClassroomService(userId);
  if (!classroom) redirect(CLASSROOM_SETUP_ROUTE);

  return <ClassroomOverview classroom={classroom} />;
}
