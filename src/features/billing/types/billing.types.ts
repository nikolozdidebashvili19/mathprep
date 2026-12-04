import { PaymentStatus, Plan, PlanLimits, SubscriptionStatus } from '@/shared/const/billing.const';

export type PlanUsage = {
  quickDiagnostics: number;
  practiceToday: number;
  /** In the current month for PRO, ever for FREE. */
  handwritingGrades: number;
};

export type PaymentRow = {
  id: string;
  status: PaymentStatus;
  /** Smallest currency unit (2900 = 29.00). */
  amount: number;
  currency: string;
  invoiceUrl: string | null;
  paidAt: string;
};

/** Payments page: the plan, the subscription state that matters to the student, and usage against the limits. */
export type BillingOverview = {
  plan: Plan;
  limits: PlanLimits;
  usage: PlanUsage;
  subscription: {
    status: SubscriptionStatus;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
    paymentFailed: boolean;
  } | null;
  /** True when a Dodo customer exists, so the portal link works. */
  canManage: boolean;
  /** Newest first. */
  payments: PaymentRow[];
};

export type CheckoutResult = { url: string };
export type PortalResult = { url: string };

export type WebhookResult = { received: true; applied: boolean };
