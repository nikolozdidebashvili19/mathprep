'use client';
import { ExternalLink, Loader2 } from 'lucide-react';

import { useBillingPortal } from '@/features/billing/hooks/use-billing-portal';
import { Button } from '@/shared/components/ui/button';
import { BILLING_COPY } from '@/shared/const/billing.const';

/** Opens the Dodo customer portal: cancel, change card, invoices. */
export const ManageSubscriptionButton = () => {
  const { openPortal, pending, error } = useBillingPortal();
  return (
    <div className="flex flex-col items-stretch gap-1">
      <Button type="button" variant="outline" size="lg" onClick={() => void openPortal()} disabled={pending}>
        {pending ? <Loader2 className="size-5 animate-spin" /> : <ExternalLink className="size-5" />}
        {BILLING_COPY.manageCta}
      </Button>
      {error && <p className="rounded-xl bg-card px-3 py-1 text-sm font-bold text-destructive">{error}</p>}
    </div>
  );
};
