import { Check, Crown } from 'lucide-react';
import Link from 'next/link';

import { UpgradeButton } from '@/features/billing/components/upgrade-button';
import { Button } from '@/shared/components/ui/button';
import { BILLING_COPY, PLAN_LIMIT_COPY, PlanLimitCode, PRO_BENEFITS } from '@/shared/const/billing.const';

type UpgradePromptProps = {
  limit: PlanLimitCode;
  /** `page`: takes the whole screen (session pages). `inline`: a card inside a panel. */
  variant?: 'page' | 'inline';
  /** Page variant: where "later" goes. */
  backHref?: string;
};

/** Shown whenever a plan limit stops an action: what happened, what PRO adds, and the checkout button. */
export const UpgradePrompt = ({ limit, variant = 'page', backHref }: UpgradePromptProps) => {
  const copy = PLAN_LIMIT_COPY[limit];

  if (variant === 'inline') {
    return (
      <div className="animate-rise flex flex-col gap-3 rounded-2xl border-2 border-xp/40 bg-xp/10 p-4">
        <div className="flex items-start gap-3">
          <Crown className="size-6 shrink-0 text-xp" />
          <div className="flex flex-col gap-1">
            <p className="font-extrabold">{copy.title}</p>
            <p className="text-sm font-semibold text-muted-foreground">{copy.body}</p>
          </div>
        </div>
        {copy.upgrade && <UpgradeButton size="default" />}
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      <span className="animate-pop inline-flex size-20 items-center justify-center rounded-3xl bg-xp text-white">
        <Crown className="size-10" strokeWidth={2.25} />
      </span>
      <div className="animate-rise flex flex-col gap-2">
        <h1 className="text-2xl">{copy.title}</h1>
        <p className="font-semibold text-muted-foreground">{copy.body}</p>
      </div>
      {copy.upgrade && (
        <div className="animate-rise-1 flex w-full flex-col gap-4 rounded-2xl border-2 bg-card p-5 text-left">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-lg font-extrabold">PRO</span>
            <span className="font-extrabold text-primary">{BILLING_COPY.pricePerMonth}</span>
          </div>
          <ul className="flex flex-col gap-2">
            {PRO_BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2 text-sm font-semibold">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={3} />
                {benefit}
              </li>
            ))}
          </ul>
          <UpgradeButton />
        </div>
      )}
      {backHref && (
        <Button asChild variant="ghost">
          <Link href={backHref}>{BILLING_COPY.upgradeLater}</Link>
        </Button>
      )}
    </div>
  );
};
