import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/billing/repository/subscription.repository', () => ({
  subscriptionRepository: {
    findByUserId: vi.fn(),
    findByDodoSubscriptionId: vi.fn(),
    findByDodoCustomerId: vi.fn(),
    upsertForUser: vi.fn(),
    setPaymentFailedAt: vi.fn(),
  },
}));
vi.mock('@/features/billing/repository/payment.repository', () => ({ paymentRepository: { upsert: vi.fn(), findByUser: vi.fn() } }));
vi.mock('@/features/billing/repository/webhook-event.repository', () => ({ webhookEventRepository: { exists: vi.fn(), record: vi.fn() } }));
vi.mock('@/features/billing/repository/usage-event.repository', () => ({ usageEventRepository: { countSince: vi.fn().mockResolvedValue(0) } }));
vi.mock('@/features/attempt/repository/attempt.repository', () => ({ attemptRepository: { countByContextSince: vi.fn().mockResolvedValue(0) } }));
vi.mock('@/features/diagnostic/repository/diagnostic-session.repository', () => ({
  diagnosticSessionRepository: { countQuickByUser: vi.fn().mockResolvedValue(0) },
}));
vi.mock('@/features/auth/repository/user.repository', () => ({ userRepository: { findById: vi.fn(), findByEmail: vi.fn() } }));
vi.mock('@/shared/lib/dodo', () => ({ dodo: { createProCheckout: vi.fn(), createPortalLink: vi.fn() } }));
vi.mock('@/features/tutoring/service/tutoring.service', () => ({ markBookingPaidService: vi.fn().mockResolvedValue(true) }));

import { userRepository } from '@/features/auth/repository/user.repository';
import { UserDocument } from '@/features/auth/schema/user.schema';
import { paymentRepository } from '@/features/billing/repository/payment.repository';
import { subscriptionRepository } from '@/features/billing/repository/subscription.repository';
import { webhookEventRepository } from '@/features/billing/repository/webhook-event.repository';
import { PaymentDocument } from '@/features/billing/schema/payment.schema';
import { SubscriptionDocument } from '@/features/billing/schema/subscription.schema';
import {
  createCheckoutService,
  createPortalService,
  getBillingOverviewService,
  handleDodoWebhookService,
  shouldApply,
} from '@/features/billing/service/billing.service';
import { markBookingPaidService } from '@/features/tutoring/service/tutoring.service';
import { dodo, DodoWebhookEvent } from '@/shared/lib/dodo';

const USER = '64b000000000000000000001';
const subs = vi.mocked(subscriptionRepository);
const events = vi.mocked(webhookEventRepository);

type SubscriptionEvent = Extract<DodoWebhookEvent, { type: `subscription.${string}` }>;
type SubscriptionData = SubscriptionEvent['data'];
type PaymentEvent = Extract<DodoWebhookEvent, { type: `payment.${string}` }>;

/** A complete Dodo subscription payload (every required SDK field), with overrides. */
const subscriptionData = (over: Partial<SubscriptionData> = {}): SubscriptionData => ({
  addons: [],
  billing: { country: 'GE' },
  billing_mode: 'normal',
  brand_id: 'brd_1',
  cancel_at_next_billing_date: false,
  created_at: '2026-12-01T10:00:00Z',
  credit_entitlement_cart: [],
  currency: 'GEL',
  customer: { customer_id: 'cus_1', email: 'student@example.ge', name: 'S' },
  has_payment_method: true,
  metadata: { userId: USER },
  meter_credit_entitlement_cart: [],
  meters: [],
  next_billing_date: '2027-01-01T10:00:00Z',
  on_demand: false,
  payment_frequency_count: 1,
  payment_frequency_interval: 'Month',
  previous_billing_date: '2026-12-01T10:00:00Z',
  product_id: 'pdt_pro',
  quantity: 1,
  recurring_pre_tax_amount: 2900,
  status: 'active',
  subscription_id: 'sub_1',
  subscription_period_count: 12,
  subscription_period_interval: 'Month',
  tax_inclusive: true,
  trial_period_days: 0,
  ...over,
});

const subscriptionEvent = (type: SubscriptionEvent['type'], over: Partial<SubscriptionData> = {}, timestamp = '2026-12-01T10:00:00Z') =>
  ({ business_id: 'bus_1', type, timestamp, data: subscriptionData(over) }) as SubscriptionEvent;

const paymentEvent = (type: PaymentEvent['type'], subscriptionId: string | null) =>
  ({
    business_id: 'bus_1',
    type,
    timestamp: '2026-12-05T10:00:00Z',
    data: {
      billing: { country: 'GE' },
      brand_id: 'brd_1',
      business_id: 'bus_1',
      created_at: '2026-12-05T10:00:00Z',
      currency: 'GEL',
      customer: { customer_id: 'cus_1', email: 'student@example.ge', name: 'S' },
      digital_products_delivered: false,
      disputes: [],
      includes_usage: false,
      is_multi_subscription: false,
      is_update_payment_method: false,
      metadata: {},
      payment_id: 'pay_1',
      payment_provider: 'dodo',
      refunds: [],
      retry_attempt: 0,
      service_periods: [],
      settlement_amount: 2900,
      settlement_currency: 'GEL',
      subscription_ids: subscriptionId ? [subscriptionId] : [],
      total_amount: 2900,
      subscription_id: subscriptionId,
    },
  }) as PaymentEvent;

const stored = (over: Partial<SubscriptionDocument> = {}): SubscriptionDocument =>
  ({
    _id: new Types.ObjectId(),
    userId: new Types.ObjectId(USER),
    dodoCustomerId: 'cus_1',
    dodoSubscriptionId: 'sub_1',
    status: 'active',
    currentPeriodEnd: new Date('2099-01-01'),
    cancelAtPeriodEnd: false,
    paymentFailedAt: null,
    lastEventAt: new Date('2026-11-01T00:00:00Z'),
    ...over,
  }) as SubscriptionDocument;

beforeEach(() => {
  vi.clearAllMocks();
  events.exists.mockResolvedValue(false);
  subs.findByUserId.mockResolvedValue(null);
  subs.findByDodoSubscriptionId.mockResolvedValue(null);
  subs.findByDodoCustomerId.mockResolvedValue(null);
  subs.setPaymentFailedAt.mockResolvedValue(1);
  vi.mocked(paymentRepository.findByUser).mockResolvedValue([]);
});

describe('handleDodoWebhookService', () => {
  it('subscription.active stores the subscription for the user in checkout metadata and records the delivery', async () => {
    const result = await handleDodoWebhookService('msg_1', subscriptionEvent('subscription.active'));

    expect(result).toEqual({ data: { received: true, applied: true }, status: 200 });
    expect(subs.upsertForUser).toHaveBeenCalledWith(USER, {
      dodoCustomerId: 'cus_1',
      dodoSubscriptionId: 'sub_1',
      productId: 'pdt_pro',
      status: 'active',
      currentPeriodEnd: new Date('2027-01-01T10:00:00Z'),
      cancelAtPeriodEnd: false,
      lastEventAt: new Date('2026-12-01T10:00:00Z'),
    });
    expect(events.record).toHaveBeenCalledWith('msg_1', 'subscription.active');
  });

  it('a delivery seen before is acknowledged and not applied again', async () => {
    events.exists.mockResolvedValue(true);
    const result = await handleDodoWebhookService('msg_1', subscriptionEvent('subscription.renewed'));
    expect(result.data).toEqual({ received: true, applied: false });
    expect(subs.upsertForUser).not.toHaveBeenCalled();
    expect(events.record).not.toHaveBeenCalled();
  });

  it('renewed / on_hold / cancelled / expired store the status Dodo sends', async () => {
    subs.findByUserId.mockResolvedValue(stored());
    const cases = [
      ['subscription.renewed', 'active'],
      ['subscription.on_hold', 'on_hold'],
      ['subscription.cancelled', 'cancelled'],
      ['subscription.expired', 'expired'],
    ] as const;
    for (const [type, status] of cases) {
      await handleDodoWebhookService(`msg_${type}`, subscriptionEvent(type, { status }));
      expect(subs.upsertForUser).toHaveBeenLastCalledWith(USER, expect.objectContaining({ status }));
    }
  });

  it('finds the student without metadata through the stored subscription, then by email', async () => {
    subs.findByDodoSubscriptionId.mockResolvedValue(stored());
    await handleDodoWebhookService('m1', subscriptionEvent('subscription.renewed', { metadata: {} }));
    expect(subs.upsertForUser).toHaveBeenLastCalledWith(USER, expect.anything());

    subs.findByDodoSubscriptionId.mockResolvedValue(null);
    vi.mocked(userRepository.findByEmail).mockResolvedValue({ _id: new Types.ObjectId(USER) } as UserDocument);
    await handleDodoWebhookService('m2', subscriptionEvent('subscription.active', { metadata: {} }));
    expect(userRepository.findByEmail).toHaveBeenCalledWith('student@example.ge');
    expect(subs.upsertForUser).toHaveBeenCalledTimes(2);
  });

  it('an event for an unknown student is acknowledged but changes nothing', async () => {
    vi.mocked(userRepository.findByEmail).mockResolvedValue(null);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const result = await handleDodoWebhookService('m1', subscriptionEvent('subscription.active', { metadata: {} }));
    expect(result.data).toEqual({ received: true, applied: false });
    expect(subs.upsertForUser).not.toHaveBeenCalled();
  });

  it('ignores an older event that arrives late', async () => {
    subs.findByUserId.mockResolvedValue(stored({ lastEventAt: new Date('2026-12-02T00:00:00Z') }));
    const result = await handleDodoWebhookService('m1', subscriptionEvent('subscription.on_hold', { status: 'on_hold' }));
    expect(result.data).toEqual({ received: true, applied: false });
    expect(subs.upsertForUser).not.toHaveBeenCalled();
  });

  it('stores each charge in the payment history (owner from metadata, else the known subscription)', async () => {
    subs.findByDodoSubscriptionId.mockResolvedValue(stored());
    await handleDodoWebhookService('p1', paymentEvent('payment.succeeded', 'sub_1'));
    expect(paymentRepository.upsert).toHaveBeenCalledWith({
      userId: USER,
      dodoPaymentId: 'pay_1',
      dodoSubscriptionId: 'sub_1',
      status: 'succeeded',
      amount: 2900,
      currency: 'GEL',
      invoiceUrl: null,
      paidAt: new Date('2026-12-05T10:00:00Z'),
    });
    await handleDodoWebhookService('p2', paymentEvent('payment.failed', 'sub_1'));
    expect(paymentRepository.upsert).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'failed' }));
  });

  it('payment.failed flags the subscription, payment.succeeded clears it; one-off payments are ignored', async () => {
    await handleDodoWebhookService('p1', paymentEvent('payment.failed', 'sub_1'));
    expect(subs.setPaymentFailedAt).toHaveBeenLastCalledWith('sub_1', new Date('2026-12-05T10:00:00Z'));
    await handleDodoWebhookService('p2', paymentEvent('payment.succeeded', 'sub_1'));
    expect(subs.setPaymentFailedAt).toHaveBeenLastCalledWith('sub_1', null);
    vi.mocked(userRepository.findByEmail).mockResolvedValue(null);
    const result = await handleDodoWebhookService('p3', paymentEvent('payment.failed', null));
    expect(result.data).toEqual({ received: true, applied: false });
  });

  it('a paid tutoring lesson (booking id in metadata) is marked paid; a failed one is not', async () => {
    const BOOKING = '64b0000000000000000000bb';
    const lesson = (type: PaymentEvent['type']) => {
      const event = paymentEvent(type, null);
      return { ...event, data: { ...event.data, metadata: { userId: USER, bookingId: BOOKING } } } as PaymentEvent;
    };

    const result = await handleDodoWebhookService('t1', lesson('payment.succeeded'));
    expect(result.data).toEqual({ received: true, applied: true });
    expect(markBookingPaidService).toHaveBeenCalledWith(BOOKING, { paymentId: 'pay_1', paidAt: new Date('2026-12-05T10:00:00Z') });
    expect(paymentRepository.upsert).toHaveBeenCalledWith(expect.objectContaining({ userId: USER, dodoSubscriptionId: null }));

    await handleDodoWebhookService('t2', lesson('payment.failed'));
    expect(markBookingPaidService).toHaveBeenCalledTimes(1);
  });

  it('other event types are acknowledged and recorded', async () => {
    expect((await handleDodoWebhookService('r1', paymentEvent('payment.processing', 'sub_1'))).data).toEqual({ received: true, applied: false });
    expect(subs.setPaymentFailedAt).not.toHaveBeenCalled();
    expect(events.record).toHaveBeenCalledWith('r1', 'payment.processing');
  });
});

describe('shouldApply', () => {
  const at = new Date('2026-12-01T10:00:00Z');
  it('a late "ended" event of an old subscription does not overwrite a newer paid one', () => {
    const current = stored({ dodoSubscriptionId: 'sub_new' });
    expect(shouldApply(current, { subscriptionId: 'sub_old', status: 'expired', at })).toBe(false);
    expect(shouldApply(current, { subscriptionId: 'sub_new', status: 'cancelled', at })).toBe(true);
    expect(shouldApply(stored({ dodoSubscriptionId: 'sub_new', status: 'expired' }), { subscriptionId: 'sub_old', status: 'active', at })).toBe(true);
  });
});

describe('checkout and portal', () => {
  it('starts a checkout for a FREE student with their email, returning to settings', async () => {
    vi.mocked(userRepository.findById).mockResolvedValue({ _id: new Types.ObjectId(USER), email: 'a@b.ge', name: 'ნიკა' } as UserDocument);
    vi.mocked(dodo.createProCheckout).mockResolvedValue({ sessionId: 'cks', url: 'https://pay' });

    expect(await createCheckoutService(USER, 'https://erovnuli.ge')).toEqual({ data: { url: 'https://pay' }, status: 200 });
    expect(dodo.createProCheckout).toHaveBeenCalledWith({
      userId: USER,
      customer: { email: 'a@b.ge', name: 'ნიკა' },
      returnUrl: 'https://erovnuli.ge/payments?checkout=done',
    });
  });

  it('a returning subscriber reuses the Dodo customer; an active PRO cannot buy twice', async () => {
    vi.mocked(userRepository.findById).mockResolvedValue({ _id: new Types.ObjectId(USER), email: 'a@b.ge', name: 'n' } as UserDocument);
    vi.mocked(dodo.createProCheckout).mockResolvedValue({ sessionId: 'cks', url: 'https://pay' });
    subs.findByUserId.mockResolvedValue(stored({ status: 'expired' }));
    await createCheckoutService(USER, 'https://x');
    expect(vi.mocked(dodo.createProCheckout).mock.calls[0][0].customer).toEqual({ customerId: 'cus_1' });

    subs.findByUserId.mockResolvedValue(stored());
    expect(await createCheckoutService(USER, 'https://x')).toEqual({ data: { error: 'ALREADY_PRO' }, status: 409 });
  });

  it('an on-hold subscription is fixed in the portal, not with a second checkout', async () => {
    vi.mocked(userRepository.findById).mockResolvedValue({ _id: new Types.ObjectId(USER), email: 'a@b.ge', name: 'n' } as UserDocument);
    subs.findByUserId.mockResolvedValue(stored({ status: 'on_hold' }));
    expect(await createCheckoutService(USER, 'https://x')).toEqual({ data: { error: 'SUBSCRIPTION_ON_HOLD' }, status: 409 });
    expect(dodo.createProCheckout).not.toHaveBeenCalled();
  });

  it('a Dodo error becomes a 502, not a throw', async () => {
    vi.mocked(userRepository.findById).mockResolvedValue({ _id: new Types.ObjectId(USER), email: 'a@b.ge', name: 'n' } as UserDocument);
    vi.mocked(dodo.createProCheckout).mockRejectedValue(new Error('network'));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(await createCheckoutService(USER, 'https://x')).toEqual({ data: { error: 'CHECKOUT_FAILED' }, status: 502 });
  });

  it('portal needs a subscription', async () => {
    expect((await createPortalService(USER, 'https://x')).status).toBe(404);
    subs.findByUserId.mockResolvedValue(stored());
    vi.mocked(dodo.createPortalLink).mockResolvedValue('https://portal');
    expect(await createPortalService(USER, 'https://x')).toEqual({ data: { url: 'https://portal' }, status: 200 });
    expect(dodo.createPortalLink).toHaveBeenCalledWith('cus_1', 'https://x/payments');
  });
});

describe('getBillingOverviewService', () => {
  it('FREE without a subscription', async () => {
    const overview = await getBillingOverviewService(USER);
    expect(overview).toMatchObject({ plan: 'FREE', subscription: null, canManage: false, limits: { practicePerDay: 10 } });
  });

  it('lists payments newest first as plain rows', async () => {
    vi.mocked(paymentRepository.findByUser).mockResolvedValue([
      { dodoPaymentId: 'pay_2', status: 'succeeded', amount: 2900, currency: 'GEL', invoiceUrl: 'https://inv', paidAt: new Date('2026-12-05T10:00:00Z') } as PaymentDocument,
    ]);
    const overview = await getBillingOverviewService(USER);
    expect(paymentRepository.findByUser).toHaveBeenCalledWith(USER, 24);
    expect(overview.payments).toEqual([
      { id: 'pay_2', status: 'succeeded', amount: 2900, currency: 'GEL', invoiceUrl: 'https://inv', paidAt: '2026-12-05T10:00:00.000Z' },
    ]);
  });

  it('PRO with a failed payment shows the warning flag', async () => {
    subs.findByUserId.mockResolvedValue(stored({ paymentFailedAt: new Date() }));
    const overview = await getBillingOverviewService(USER);
    expect(overview.plan).toBe('PRO');
    expect(overview.subscription?.paymentFailed).toBe(true);
    expect(overview.canManage).toBe(true);
  });
});
