import { PaymentsOverview } from '@/features/billing/components/payments-overview';
import { getBillingOverviewService } from '@/features/billing/service/billing.service';
import { auth } from '@/shared/lib/auth';

type SessionUser = { id?: string };

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const [session, { checkout }] = await Promise.all([auth(), searchParams]);
  const userId = (session?.user as SessionUser | undefined)?.id ?? '';
  const overview = await getBillingOverviewService(userId);

  return <PaymentsOverview overview={overview} checkoutReturned={checkout === 'done'} />;
}
