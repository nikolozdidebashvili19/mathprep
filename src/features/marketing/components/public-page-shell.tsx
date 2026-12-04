import { type ReactNode } from 'react';

import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';

/** Header + single readable column + footer, for the public pricing and legal pages. */
export const PublicPageShell = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col bg-background text-foreground">
    <Header />
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6">{children}</main>
    <Footer />
  </div>
);
