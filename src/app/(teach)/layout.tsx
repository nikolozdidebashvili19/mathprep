import { redirect } from 'next/navigation';
import { type ReactNode } from 'react';

import { Header } from '@/shared/components/layout/header';
import { auth } from '@/shared/lib/auth';
import { SessionProvider } from '@/shared/providers/session-provider';
import { StoreProvider } from '@/shared/providers/store-provider';

/**
 * Tutors (T-031, /teach) and teachers (T-032, /classroom). Any signed-in user may open it: tutors and teachers are
 * adults, not students, so there is no grade onboarding here and no student sidebar.
 */
export default async function TeachLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session) redirect('/sign-in');

  return (
    <SessionProvider>
      <StoreProvider>
        <div className="flex min-h-screen flex-col">
          <Header />
          <main className="flex-1 px-4 py-8 sm:px-10">{children}</main>
        </div>
      </StoreProvider>
    </SessionProvider>
  );
}
