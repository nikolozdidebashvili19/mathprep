import { FileText } from 'lucide-react';

import { PaymentRow } from '@/features/billing/types/billing.types';
import { ExpandableSection } from '@/shared/components/ui/expandable-section';
import { BILLING_COPY } from '@/shared/const/billing.const';
import { cn } from '@/shared/lib/utils';
import { formatDate, formatMoney } from '@/shared/utils/format';

/** Every charge Dodo reported, newest first, in a fold-out row. */
export const PaymentHistory = ({ payments }: { payments: PaymentRow[] }) => (
  <ExpandableSection title={BILLING_COPY.historyTitle} count={payments.length}>
    {payments.length === 0 ? (
      <p className="text-sm font-semibold text-muted-foreground">{BILLING_COPY.historyEmpty}</p>
    ) : (
      <ul className="flex flex-col divide-y-2">
        {payments.map((payment) => {
          const ok = payment.status === 'succeeded';
          return (
            <li key={payment.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <span className="min-w-28 text-sm font-semibold text-muted-foreground">{formatDate(payment.paidAt, 'ka-GE')}</span>
              <span className="flex-1 font-extrabold">{formatMoney(payment.amount, payment.currency)}</span>
              <span
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-extrabold',
                  ok ? 'bg-primary/15 text-primary' : 'bg-destructive/10 text-destructive'
                )}
              >
                {ok ? BILLING_COPY.paymentSucceeded : BILLING_COPY.paymentFailedLabel}
              </span>
              {payment.invoiceUrl && (
                <a
                  href={payment.invoiceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-sm font-extrabold text-sky hover:underline"
                >
                  <FileText className="size-4" />
                  {BILLING_COPY.invoice}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    )}
  </ExpandableSection>
);
