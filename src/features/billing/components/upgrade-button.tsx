'use client';
import { Crown, Loader2 } from 'lucide-react';

import { useCheckout } from '@/features/billing/hooks/use-checkout';
import { Button } from '@/shared/components/ui/button';
import { BILLING_COPY } from '@/shared/const/billing.const';

type UpgradeButtonProps = {
  size?: 'default' | 'lg' | 'sm';
  /** `outline` on a coloured banner, where the green default would disappear. */
  variant?: 'default' | 'outline';
  className?: string;
};

/** "Go PRO": opens Dodo checkout. Errors show under the button. */
export const UpgradeButton = ({ size = 'lg', variant = 'default', className }: UpgradeButtonProps) => {
  const { startCheckout, pending, error } = useCheckout();
  return (
    <div className="flex flex-col items-stretch gap-2">
      <Button type="button" size={size} variant={variant} className={className} onClick={() => void startCheckout()} disabled={pending}>
        {pending ? <Loader2 className="size-5 animate-spin" /> : <Crown className="size-5" />}
        {BILLING_COPY.upgradeCta}
      </Button>
      {error && <p className="rounded-xl bg-card px-3 py-1 text-sm font-bold text-destructive">{error}</p>}
    </div>
  );
};
