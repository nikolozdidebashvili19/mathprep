import { Crown } from 'lucide-react';
import { type ReactNode } from 'react';

import { UpgradeButton } from '@/features/billing/components/upgrade-button';
import { BILLING_COPY, Plan, PLAN_FEATURES } from '@/shared/const/billing.const';
import { cn } from '@/shared/lib/utils';

type PlanCardProps = {
  plan: Plan;
  current?: boolean;
  /** Button under the feature list (upgrade on /payments, sign-up links on /pricing). */
  action?: ReactNode;
};

const CurrentBadge = () => (
  <span className="rounded-full bg-sky/15 px-3 py-1 text-xs font-extrabold text-sky">{BILLING_COPY.currentPlan}</span>
);

export const PlanCard = ({ plan, current = false, action }: PlanCardProps) => {
  const isPro = plan === 'PRO';
  return (
    <div className={cn('flex flex-col gap-4 rounded-2xl border-2 bg-card p-5', isPro && 'border-xp', current && 'border-sky')}>
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-xl font-extrabold">
          {isPro && <Crown className="size-6 text-xp" />}
          {isPro ? 'PRO' : BILLING_COPY.free}
        </span>
        {current && <CurrentBadge />}
      </div>
      <p className={cn('text-2xl font-extrabold', isPro ? 'text-primary' : 'text-muted-foreground')}>
        {isPro ? BILLING_COPY.pricePerMonth : BILLING_COPY.freePrice}
      </p>
      <ul className="flex flex-1 flex-col divide-y-2">
        {PLAN_FEATURES.map((feature) => (
          <li key={feature.label} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span className="font-semibold text-muted-foreground">{feature.label}</span>
            <span className="text-right font-extrabold">{isPro ? feature.pro : feature.free}</span>
          </li>
        ))}
      </ul>
      {action}
    </div>
  );
};

/** FREE and PRO side by side (stacked on phones), the student's plan marked. */
export const PlanComparison = ({ plan, canUpgrade }: { plan: Plan; canUpgrade: boolean }) => (
  <div className="flex flex-col gap-3">
    <h2 className="text-lg">{BILLING_COPY.compareTitle}</h2>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <PlanCard plan="FREE" current={plan === 'FREE'} />
      <PlanCard plan="PRO" current={plan === 'PRO'} action={canUpgrade ? <UpgradeButton /> : undefined} />
    </div>
  </div>
);
