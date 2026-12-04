'use client';
import { useState } from 'react';

import { PortalResult } from '@/features/billing/types/billing.types';
import { BILLING_COPY } from '@/shared/const/billing.const';
import { http } from '@/shared/lib/http';

/** Opens the Dodo customer portal (cancel, change card, invoices). */
export const useBillingPortal = () => {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openPortal = async () => {
    setPending(true);
    setError(null);
    try {
      const { url } = await http.post<PortalResult>('/billing/portal', {});
      window.location.assign(url);
    } catch {
      setError(BILLING_COPY.portalError);
      setPending(false);
    }
  };

  return { openPortal, pending, error };
};
