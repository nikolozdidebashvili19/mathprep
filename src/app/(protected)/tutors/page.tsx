import { TutorsOverview } from '@/features/tutoring/components/tutors-overview';
import { getTutorsPageService } from '@/features/tutoring/service/tutoring.service';
import { auth } from '@/shared/lib/auth';

type SessionUser = { id?: string; role?: 'admin' | 'user' };

export default async function TutorsPage({ searchParams }: { searchParams: Promise<{ booking?: string }> }) {
  const [session, { booking }] = await Promise.all([auth(), searchParams]);
  const user = session?.user as SessionUser | undefined;
  const data = await getTutorsPageService(user?.id ?? '', user?.role ?? 'user');

  return <TutorsOverview data={data} bookingReturned={booking === 'done'} />;
}
