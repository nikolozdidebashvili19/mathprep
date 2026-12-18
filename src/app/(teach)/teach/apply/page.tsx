import { TutorApplicationForm } from '@/features/tutoring/components/tutor-application-form';
import { getOwnApplicationService } from '@/features/tutoring/service/tutoring.service';
import { ONBOARDING_ROUTE, TEACH_ROUTE, TUTORS_ROUTE } from '@/shared/const/routes.const';
import { auth } from '@/shared/lib/auth';

type SessionUser = { id?: string; grade?: number | null };

export default async function TeachApplyPage() {
  const session = await auth();
  const user = session?.user as SessionUser | undefined;
  const initial = await getOwnApplicationService(user?.id ?? '');
  // Back to where the user came from: their tutor page, the tutors list (students), or the onboarding (new users).
  const backHref = initial ? TEACH_ROUTE : user?.grade ? TUTORS_ROUTE : ONBOARDING_ROUTE;

  return <TutorApplicationForm initial={initial} backHref={backHref} />;
}
