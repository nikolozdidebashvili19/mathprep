'use client';
import { useState } from 'react';

import { CheckoutResult } from '@/features/billing/types/billing.types';
import { BILLING_COPY } from '@/shared/const/billing.const';
import { http } from '@/shared/lib/http';

/** Starts a PRO checkout and sends the student to Dodo's hosted payment page. */
export const useCheckout = () => {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startCheckout = async () => {
    setPending(true);
    setError(null);
    try {
      const { url } = await http.post<CheckoutResult>('/checkout', {});
      // Stays "pending" while the browser leaves for the payment page.
      window.location.assign(url);
    } catch (e) {
      const code = (e as Error).message;
      setError(code === 'ALREADY_PRO' ? BILLING_COPY.alreadyPro : code === 'SUBSCRIPTION_ON_HOLD' ? BILLING_COPY.onHold : BILLING_COPY.checkoutError);
      setPending(false);
    }
  };

  return { startCheckout, pending, error };
};
