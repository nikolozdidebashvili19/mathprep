import { redirect } from 'next/navigation';

import { ClassroomSetupForm } from '@/features/classroom/components/classroom-setup-form';
import { getClassroomService } from '@/features/classroom/service/classroom.service';
import { CLASSROOM_ROUTE, HOME_ROUTE_AFTER_LOGIN, ONBOARDING_ROUTE } from '@/shared/const/routes.const';
import { auth } from '@/shared/lib/auth';

type SessionUser = { id?: string; grade?: number | null };

export default async function ClassroomSetupPage() {
  const session = await auth();
  const user = session?.user as SessionUser | undefined;
  if (await getClassroomService(user?.id ?? '')) redirect(CLASSROOM_ROUTE);

  return <ClassroomSetupForm backHref={user?.grade ? HOME_ROUTE_AFTER_LOGIN : ONBOARDING_ROUTE} />;
}
