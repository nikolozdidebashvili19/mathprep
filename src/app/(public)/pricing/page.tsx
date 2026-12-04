
import { PricingView } from '@/features/marketing/components/pricing-view';
import { APP_NAME } from '@/shared/const/app.const';
import { PRICING_COPY } from '@/shared/const/billing.const';
import { auth } from '@/shared/lib/auth';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: `${PRICING_COPY.pageTitle} · ${APP_NAME}` };

export default async function PricingPage() {
  const session = await auth();
  return <PricingView signedIn={Boolean(session?.user)} />;
}
