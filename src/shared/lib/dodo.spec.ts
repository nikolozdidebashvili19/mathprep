import { createHmac, randomBytes } from 'crypto';

import DodoPayments from 'dodopayments';
import { describe, expect, it, vi } from 'vitest';

import { createDodoClient, DodoConfigError } from '@/shared/lib/dodo';

const ENV = { DODO_API_KEY: 'dodo_test_key', DODO_WEBHOOK_SECRET: '', DODO_PRO_PRODUCT_ID: 'pdt_pro' };

/** A real SDK instance with the two calls the wrapper makes stubbed (no network). */
const fakeSdk = () => {
  const sdk = new DodoPayments({ bearerToken: 'dodo_test_key', environment: 'test_mode' });
  const create = vi
    .spyOn(sdk.checkoutSessions, 'create')
    .mockResolvedValue({ session_id: 'cks_1', checkout_url: 'https://test.checkout.dodopayments.com/cks_1' });
  const portal = vi.spyOn(sdk.customers.customerPortal, 'create').mockResolvedValue({ link: 'https://portal/abc' });
  return { sdk, create, portal };
};

/** Signs like Dodo does (Standard Webhooks): base64 HMAC-SHA256 of "id.timestamp.body" with the decoded secret. */
const sign = (secretBytes: Buffer, id: string, timestamp: number, body: string) =>
  `v1,${createHmac('sha256', secretBytes).update(`${id}.${timestamp}.${body}`).digest('base64')}`;

describe('DodoClient', () => {
  it('defaults to test mode; live only when asked', () => {
    expect(createDodoClient(ENV).environment).toBe('test_mode');
    expect(createDodoClient({ ...ENV, DODO_ENVIRONMENT: 'live_mode' }).environment).toBe('live_mode');
    expect(createDodoClient({ ...ENV, DODO_ENVIRONMENT: 'anything' }).environment).toBe('test_mode');
  });

  it('creates a PRO checkout with the user id in metadata and a new customer', async () => {
    const { sdk, create } = fakeSdk();
    const client = createDodoClient(ENV, () => sdk);

    const result = await client.createProCheckout({ userId: 'u1', customer: { email: 'a@b.ge', name: 'ნიკა' }, returnUrl: 'http://x/settings' });

    expect(result).toEqual({ sessionId: 'cks_1', url: 'https://test.checkout.dodopayments.com/cks_1' });
    expect(create).toHaveBeenCalledWith({
      product_cart: [{ product_id: 'pdt_pro', quantity: 1 }],
      customer: { email: 'a@b.ge', name: 'ნიკა' },
      metadata: { userId: 'u1' },
      return_url: 'http://x/settings',
    });
  });

  it('reuses an existing Dodo customer', async () => {
    const { sdk, create } = fakeSdk();
    await createDodoClient(ENV, () => sdk).createProCheckout({ userId: 'u1', customer: { customerId: 'cus_9' }, returnUrl: 'r' });
    expect(create.mock.calls[0][0].customer).toEqual({ customer_id: 'cus_9' });
  });

  it('fails clearly when the key or product is missing', async () => {
    const { sdk } = fakeSdk();
    await expect(createDodoClient({ ...ENV, DODO_API_KEY: undefined }, () => sdk).createPortalLink('cus_1', 'r')).rejects.toBeInstanceOf(DodoConfigError);
    await expect(
      createDodoClient({ ...ENV, DODO_PRO_PRODUCT_ID: undefined }, () => sdk).createProCheckout({ userId: 'u', customer: { customerId: 'c' }, returnUrl: 'r' })
    ).rejects.toThrow('DODO_PRO_PRODUCT_ID');
  });

  it('creates a one-time tutoring checkout at the given amount with the booking id in metadata', async () => {
    const { sdk, create } = fakeSdk();
    const client = createDodoClient({ ...ENV, DODO_TUTORING_PRODUCT_ID: 'pdt_lesson' }, () => sdk);

    const result = await client.createTutoringCheckout({
      userId: 'u1',
      bookingId: 'b1',
      customer: { email: 'a@b.ge', name: 'ნიკა' },
      amount: 8000,
      returnUrl: 'http://x/tutors',
    });

    expect(result.url).toBe('https://test.checkout.dodopayments.com/cks_1');
    expect(create).toHaveBeenCalledWith({
      product_cart: [{ product_id: 'pdt_lesson', quantity: 1, amount: 8000 }],
      customer: { email: 'a@b.ge', name: 'ნიკა' },
      metadata: { userId: 'u1', bookingId: 'b1' },
      return_url: 'http://x/tutors',
    });
    await expect(
      createDodoClient(ENV, () => sdk).createTutoringCheckout({ userId: 'u', bookingId: 'b', customer: { email: 'e', name: 'n' }, amount: 1, returnUrl: 'r' })
    ).rejects.toThrow('DODO_TUTORING_PRODUCT_ID');
  });

  it('returns the portal link with the return URL', async () => {
    const { sdk, portal } = fakeSdk();
    expect(await createDodoClient(ENV, () => sdk).createPortalLink('cus_1', 'http://x/settings')).toBe('https://portal/abc');
    expect(portal).toHaveBeenCalledWith('cus_1', { return_url: 'http://x/settings' });
  });

  describe('verifyWebhook (real SDK verification)', () => {
    const secretBytes = randomBytes(24);
    const env = { ...ENV, DODO_WEBHOOK_SECRET: `whsec_${secretBytes.toString('base64')}` };
    const body = JSON.stringify({ business_id: 'b', type: 'subscription.active', timestamp: '2026-12-01T10:00:00Z', data: { subscription_id: 'sub_1' } });

    it('accepts a correctly signed body and returns the event', () => {
      const ts = Math.floor(Date.now() / 1000);
      const event = createDodoClient(env).verifyWebhook(body, {
        'webhook-id': 'msg_1',
        'webhook-timestamp': String(ts),
        'webhook-signature': sign(secretBytes, 'msg_1', ts, body),
      });
      expect(event.type).toBe('subscription.active');
    });

    it('rejects a tampered body, a wrong secret and a stale timestamp', () => {
      const ts = Math.floor(Date.now() / 1000);
      const headers = { 'webhook-id': 'msg_1', 'webhook-timestamp': String(ts), 'webhook-signature': sign(secretBytes, 'msg_1', ts, body) };
      const client = createDodoClient(env);
      expect(() => client.verifyWebhook(body.replace('sub_1', 'sub_2'), headers)).toThrow();
      expect(() => client.verifyWebhook(body, { ...headers, 'webhook-signature': sign(randomBytes(24), 'msg_1', ts, body) })).toThrow();
      const old = ts - 60 * 60;
      expect(() =>
        client.verifyWebhook(body, { 'webhook-id': 'msg_1', 'webhook-timestamp': String(old), 'webhook-signature': sign(secretBytes, 'msg_1', old, body) })
      ).toThrow();
    });

    it('refuses to verify without a secret', () => {
      expect(() => createDodoClient(ENV).verifyWebhook(body, {})).toThrow(DodoConfigError);
    });
  });
});
