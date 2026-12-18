import { redirect } from 'next/navigation';
import { type ReactNode } from 'react';

import { DashboardShell } from '@/shared/components/layout/dashboard-shell';
import { Header } from '@/shared/components/layout/header';
import { CLASSROOM_ROUTE, ONBOARDING_ROUTE, TEACH_ROUTE } from '@/shared/const/routes.const';
import { auth } from '@/shared/lib/auth';
import { SessionProvider } from '@/shared/providers/session-provider';
import { StoreProvider } from '@/shared/providers/store-provider';

type SessionUser = {
  role?: 'admin' | 'user';
  grade?: number | null;
  isTutor?: boolean;
  isTeacher?: boolean;
};

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  // Any signed-in student may enter. Admin-only areas (T-011) check the role themselves.
  if (!session) redirect('/sign-in');

  // Students must give their grade first (T-005). Admins skip onboarding; teachers and tutors who are not students go
  // to their own area (/classroom, /teach).
  const sessionUser = session.user as SessionUser | undefined;
  if (sessionUser?.role !== 'admin' && !sessionUser?.grade) {
    redirect(sessionUser?.isTeacher ? CLASSROOM_ROUTE : sessionUser?.isTutor ? TEACH_ROUTE : ONBOARDING_ROUTE);
  }

  return (
    <SessionProvider>
      <StoreProvider>
        <div className="flex min-h-screen flex-col">
          <Header />
          <DashboardShell>{children}</DashboardShell>
        </div>
      </StoreProvider>
    </SessionProvider>
  );
}
