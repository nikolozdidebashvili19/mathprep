import { userRepository } from '@/features/auth/repository/user.repository';
import { paymentRepository } from '@/features/billing/repository/payment.repository';
import { subscriptionRepository } from '@/features/billing/repository/subscription.repository';
import { webhookEventRepository } from '@/features/billing/repository/webhook-event.repository';
import { SubscriptionDocument } from '@/features/billing/schema/subscription.schema';
import { getPlanUsageService, planOf } from '@/features/billing/service/entitlements.service';
import { BillingOverview, CheckoutResult, PortalResult, WebhookResult } from '@/features/billing/types/billing.types';
import { markBookingPaidService } from '@/features/tutoring/service/tutoring.service';
import { PAYMENT_HISTORY_LIMIT, PLAN_LIMITS } from '@/shared/const/billing.const';
import { PAYMENTS_ROUTE } from '@/shared/const/routes.const';
import { dodo, DodoWebhookEvent } from '@/shared/lib/dodo';
import { ServiceResult } from '@/shared/types/common';

type SubscriptionEvent = Extract<DodoWebhookEvent, { type: `subscription.${string}` }>;
type PaymentEvent = Extract<DodoWebhookEvent, { type: 'payment.succeeded' | 'payment.failed' }>;
type DodoSubscription = SubscriptionEvent['data'];

const isSubscriptionEvent = (event: DodoWebhookEvent): event is SubscriptionEvent => event.type.startsWith('subscription.');
const isPaymentEvent = (event: DodoWebhookEvent): event is PaymentEvent => event.type === 'payment.succeeded' || event.type === 'payment.failed';

const OBJECT_ID_LENGTH = 24;

/** Hosted Dodo checkout for PRO. A returning subscriber reuses their Dodo customer, so the portal shows one history. */
export async function createCheckoutService(userId: string, appUrl: string): Promise<ServiceResult<CheckoutResult>> {
  const [user, sub] = await Promise.all([userRepository.findById(userId), subscriptionRepository.findByUserId(userId)]);
  if (!user) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (planOf(sub) === 'PRO') return { data: { error: 'ALREADY_PRO' }, status: 409 };
  // A declined renewal is fixed in the portal; a new checkout would start a second subscription.
  if (sub?.status === 'on_hold') return { data: { error: 'SUBSCRIPTION_ON_HOLD' }, status: 409 };
  try {
    const { url } = await dodo.createProCheckout({
      userId,
      customer: sub ? { customerId: sub.dodoCustomerId } : { email: user.email, name: user.name },
      returnUrl: `${appUrl}${PAYMENTS_ROUTE}?checkout=done`,
    });
    return { data: { url }, status: 200 };
  } catch (error) {
    console.error('[billing] checkout failed', error);
    return { data: { error: 'CHECKOUT_FAILED' }, status: 502 };
  }
}

/** Dodo customer portal: cancel, change card, invoices. Only for students who have subscribed before. */
export async function createPortalService(userId: string, appUrl: string): Promise<ServiceResult<PortalResult>> {
  const sub = await subscriptionRepository.findByUserId(userId);
  if (!sub) return { data: { error: 'NO_SUBSCRIPTION' }, status: 404 };
  try {
    return { data: { url: await dodo.createPortalLink(sub.dodoCustomerId, `${appUrl}${PAYMENTS_ROUTE}`) }, status: 200 };
  } catch (error) {
    console.error('[billing] portal failed', error);
    return { data: { error: 'PORTAL_FAILED' }, status: 502 };
  }
}

export async function getBillingOverviewService(userId: string, now = new Date()): Promise<BillingOverview> {
  const [sub, payments] = await Promise.all([
    subscriptionRepository.findByUserId(userId),
    paymentRepository.findByUser(userId, PAYMENT_HISTORY_LIMIT),
  ]);
  const plan = planOf(sub, now);
  const limits = PLAN_LIMITS[plan];
  return {
    plan,
    limits,
    usage: await getPlanUsageService(userId, limits, now),
    subscription: sub
      ? {
        status: sub.status,
        currentPeriodEnd: sub.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toISOString() : null,
        cancelAtPeriodEnd: sub.cancelAtPeriodEnd ?? false,
        paymentFailed: Boolean(sub.paymentFailedAt),
      }
      : null,
    canManage: Boolean(sub),
    payments: payments.map((p) => ({
      id: p.dodoPaymentId,
      status: p.status,
      amount: p.amount,
      currency: p.currency,
      invoiceUrl: p.invoiceUrl ?? null,
      paidAt: new Date(p.paidAt).toISOString(),
    })),
  };
}

type Owner = { metadata: DodoSubscription['metadata'] | null | undefined; subscriptionId: string | null; customer: DodoSubscription['customer'] };

/** The student a subscription or payment belongs to: checkout metadata first, then what we already know about it. */
async function resolveUserId({ metadata, subscriptionId, customer }: Owner): Promise<string | null> {
  const fromMetadata = metadata?.userId;
  if (typeof fromMetadata === 'string' && fromMetadata.length === OBJECT_ID_LENGTH) return fromMetadata;
  const known =
    (subscriptionId ? await subscriptionRepository.findByDodoSubscriptionId(subscriptionId) : null) ??
    (await subscriptionRepository.findByDodoCustomerId(customer.customer_id));
  if (known) return known.userId.toString();
  const byEmail = customer.email ? await userRepository.findByEmail(customer.email) : null;
  return byEmail ? byEmail._id.toString() : null;
}

/**
 * Whether an event may overwrite the stored state: never an older event, and never a late "ended" event of a previous
 * subscription over a newer one that is still paid (a student who resubscribed after an expiry).
 */
export function shouldApply(
  current: SubscriptionDocument | null,
  incoming: { subscriptionId: string; status: DodoSubscription['status']; at: Date },
  now = new Date()
): boolean {
  if (!current) return true;
  if (new Date(current.lastEventAt).getTime() > incoming.at.getTime()) return false;
  if (current.dodoSubscriptionId !== incoming.subscriptionId && planOf(current, now) === 'PRO') {
    return incoming.status === 'active';
  }
  return true;
}

async function applySubscriptionEvent(event: SubscriptionEvent): Promise<boolean> {
  const data = event.data;
  const userId = await resolveUserId({ metadata: data.metadata, subscriptionId: data.subscription_id, customer: data.customer });
  if (!userId) {
    console.error('[billing] webhook for an unknown student', event.type, data.subscription_id);
    return false;
  }
  const at = new Date(event.timestamp);
  const current = await subscriptionRepository.findByUserId(userId);
  if (!shouldApply(current, { subscriptionId: data.subscription_id, status: data.status, at })) return false;

  await subscriptionRepository.upsertForUser(userId, {
    dodoCustomerId: data.customer.customer_id,
    dodoSubscriptionId: data.subscription_id,
    productId: data.product_id ?? null,
    status: data.status,
    currentPeriodEnd: data.next_billing_date ? new Date(data.next_billing_date) : null,
    cancelAtPeriodEnd: data.cancel_at_next_billing_date ?? false,
    lastEventAt: at,
  });
  return true;
}

/**
 * Stores the charge in the student's payment history. A failed charge also flags the subscription (the payments page
 * asks for a new card); the next successful one clears the flag.
 */
async function applyPaymentEvent(event: PaymentEvent): Promise<boolean> {
  const data = event.data;
  const subscriptionId = data.subscription_id ?? null;
  const userId = await resolveUserId({ metadata: data.metadata, subscriptionId, customer: data.customer });
  if (userId) {
    await paymentRepository.upsert({
      userId,
      dodoPaymentId: data.payment_id,
      dodoSubscriptionId: subscriptionId,
      status: event.type === 'payment.failed' ? 'failed' : 'succeeded',
      amount: data.total_amount,
      currency: data.currency,
      invoiceUrl: data.invoice_url ?? null,
      paidAt: new Date(data.created_at),
    });
  }
  // A one-time tutoring lesson (T-031): the checkout put the booking id in the metadata.
  const bookingId = data.metadata?.bookingId;
  const lessonPaid =
    event.type === 'payment.succeeded' && typeof bookingId === 'string' && bookingId.length === OBJECT_ID_LENGTH
      ? await markBookingPaidService(bookingId, { paymentId: data.payment_id, paidAt: new Date(data.created_at) })
      : false;
  const flagged = subscriptionId
    ? (await subscriptionRepository.setPaymentFailedAt(subscriptionId, event.type === 'payment.failed' ? new Date(event.timestamp) : null)) > 0
    : false;
  return Boolean(userId) || flagged || lessonPaid;
}

/**
 * Applies one verified Dodo webhook. Idempotent: a delivery seen before (same webhook-id) is skipped, and the state
 * writes are upserts keyed by student, so even a double apply leaves the same result. Throws only on DB errors, which
 * the route turns into a 500 so Dodo retries.
 */
export async function handleDodoWebhookService(eventId: string, event: DodoWebhookEvent): Promise<ServiceResult<WebhookResult>> {
  if (await webhookEventRepository.exists(eventId)) return { data: { received: true, applied: false }, status: 200 };

  let applied = false;
  if (isSubscriptionEvent(event)) applied = await applySubscriptionEvent(event);
  else if (isPaymentEvent(event)) applied = await applyPaymentEvent(event);

  await webhookEventRepository.record(eventId, event.type);
  return { data: { received: true, applied }, status: 200 };
}
