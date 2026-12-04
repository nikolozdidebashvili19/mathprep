import { CircleAlert, Info, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

import { ManageSubscriptionButton } from '@/features/billing/components/manage-subscription-button';
import { PaymentHistory } from '@/features/billing/components/payment-history';
import { PlanComparison } from '@/features/billing/components/plan-comparison';
import { UpgradeButton } from '@/features/billing/components/upgrade-button';
import { BillingOverview } from '@/features/billing/types/billing.types';
import { ExpandableSection } from '@/shared/components/ui/expandable-section';
import { BILLING_COPY, PRICING_COPY } from '@/shared/const/billing.const';
import { PRIVACY_ROUTE, TERMS_ROUTE } from '@/shared/const/routes.const';
import { cn } from '@/shared/lib/utils';
import { formatDate } from '@/shared/utils/format';

type PaymentsOverviewProps = {
  overview: BillingOverview;
  /** Back from Dodo checkout: the webhook may not have arrived yet. */
  checkoutReturned: boolean;
};

const Notice = ({ tone, children }: { tone: 'info' | 'warning'; children: string }) => (
  <p
    className={cn(
      'flex items-start gap-2 rounded-2xl p-4 text-sm font-bold',
      tone === 'warning' ? 'bg-destructive/10 text-destructive' : 'bg-sky/10 text-sky'
    )}
  >
    {tone === 'warning' ? <CircleAlert className="size-5 shrink-0" /> : <Info className="size-5 shrink-0" />}
    {children}
  </p>
);

const UsageRow = ({ label, used, limit }: { label: string; used: number; limit: number | null }) => (
  <li className="flex items-center justify-between gap-4 py-2 text-sm font-semibold">
    <span>{label}</span>
    <span className="font-extrabold">{limit === null ? BILLING_COPY.unlimited : `${Math.min(used, limit)} / ${limit}`}</span>
  </li>
);

/**
 * /payments, built like the dashboard: one banner with the plan and its main action, the plan comparison, then the
 * payment history and usage in fold-out rows.
 */
export const PaymentsOverview = ({ overview, checkoutReturned }: PaymentsOverviewProps) => {
  const { plan, limits, usage, subscription } = overview;
  const isPro = plan === 'PRO';
  const periodEnd = subscription?.currentPeriodEnd ? formatDate(subscription.currentPeriodEnd, 'ka-GE') : null;
  const ending = subscription?.cancelAtPeriodEnd || subscription?.status === 'cancelled';
  // On hold = the card was declined: fixing it in the portal brings PRO back; a new checkout would double-subscribe.
  const onHold = subscription?.status === 'on_hold';

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="animate-rise text-2xl sm:text-3xl">{BILLING_COPY.pageTitle}</h1>

      {checkoutReturned && !isPro && <Notice tone="info">{BILLING_COPY.checkoutReturned}</Notice>}

      <div
        className={cn(
          'animate-rise animate-rise-1 flex flex-col gap-4 rounded-2xl bg-primary p-5 text-primary-foreground',
          'shadow-edge-primary-lg sm:flex-row sm:items-center sm:justify-between'
        )}
      >
        <div>
          <p className="text-sm font-extrabold opacity-80">{isPro ? BILLING_COPY.proBannerLabel : BILLING_COPY.freeBannerLabel}</p>
          <h2 className="text-xl">{isPro ? BILLING_COPY.proBannerTitle : BILLING_COPY.freeBannerTitle}</h2>
          <p className="mt-1 text-sm font-semibold opacity-90">
            {isPro ? periodEnd && `${ending ? BILLING_COPY.endsOn : BILLING_COPY.renewsOn} ${periodEnd}` : BILLING_COPY.freeBannerBody}
          </p>
        </div>
        <div className="shrink-0">{isPro || onHold ? <ManageSubscriptionButton /> : <UpgradeButton variant="outline" />}</div>
      </div>

      {onHold && <Notice tone="warning">{BILLING_COPY.onHold}</Notice>}
      {isPro && subscription?.paymentFailed && <Notice tone="warning">{BILLING_COPY.paymentFailed}</Notice>}

      <div className="animate-rise-2">
        <PlanComparison plan={plan} canUpgrade={!isPro && !onHold} />
      </div>

      <div className="animate-rise-2 flex flex-col gap-3">
        <PaymentHistory payments={overview.payments} />
        <ExpandableSection title={BILLING_COPY.usageTitle}>
          <ul className="flex flex-col divide-y-2">
            <UsageRow label={BILLING_COPY.usageQuick} used={usage.quickDiagnostics} limit={limits.quickDiagnostics} />
            <UsageRow label={BILLING_COPY.usagePracticeToday} used={usage.practiceToday} limit={limits.practicePerDay} />
            <UsageRow
              label={limits.handwritingGrades.per === 'month' ? BILLING_COPY.usageHandwritingMonth : BILLING_COPY.usageHandwriting}
              used={usage.handwritingGrades}
              limit={limits.handwritingGrades.count}
            />
          </ul>
        </ExpandableSection>
      </div>

      <p className="flex items-start gap-2 text-xs font-semibold text-muted-foreground">
        <ShieldCheck className="size-4 shrink-0" />
        <span>
          {BILLING_COPY.secureNote}{' '}
          <Link href={TERMS_ROUTE} className="text-sky hover:underline">
            {PRICING_COPY.termsLink}
          </Link>{' '}
          ·{' '}
          <Link href={PRIVACY_ROUTE} className="text-sky hover:underline">
            {PRICING_COPY.privacyLink}
          </Link>
        </span>
      </p>
    </div>
  );
};
