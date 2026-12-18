import { MyTeachersSection } from '@/features/classroom/components/my-teachers-section';
import { getMyTeachersService } from '@/features/classroom/service/classroom.service';
import { ProgressOverview } from '@/features/progress/components/progress-overview';
import { getProgressService } from '@/features/progress/service/progress.service';
import { auth } from '@/shared/lib/auth';

type SessionUser = { id?: string };

export default async function ProgressPage() {
  const session = await auth();
  const userId = (session?.user as SessionUser | undefined)?.id ?? '';
  const [progress, teachers] = await Promise.all([getProgressService(userId), getMyTeachersService(userId)]);

  return (
    <ProgressOverview progress={progress}>
      <MyTeachersSection teachers={teachers} />
    </ProgressOverview>
  );
}
