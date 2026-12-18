import DodoPayments from 'dodopayments';

import type { UnwrapWebhookEvent } from 'dodopayments/resources';

/**
 * Dodo Payments client (PRO subscription + one-time tutoring lessons). Test mode unless DODO_ENVIRONMENT=live_mode.
 * Env: DODO_API_KEY, DODO_WEBHOOK_SECRET, DODO_PRO_PRODUCT_ID, DODO_TUTORING_PRODUCT_ID, optional DODO_ENVIRONMENT.
 * The SDK is created on first use, so a missing key only fails the payment routes, not the build.
 */
export type DodoWebhookEvent = UnwrapWebhookEvent;

export type DodoCheckoutInput = {
  userId: string;
  /** An existing Dodo customer (a returning subscriber), or the student's email + name for a new one. */
  customer: { customerId: string } | { email: string; name: string };
  returnUrl: string;
};

export type DodoTutoringCheckoutInput = {
  userId: string;
  bookingId: string;
  customer: { email: string; name: string };
  /** Smallest currency unit (5000 = 50.00). */
  amount: number;
  returnUrl: string;
};

type DodoConfig = {
  apiKey?: string;
  webhookSecret?: string;
  proProductId?: string;
  tutoringProductId?: string;
  environment: 'test_mode' | 'live_mode';
};

export class DodoConfigError extends Error {
  constructor(name: string) {
    super(`${name} is not set`);
    this.name = 'DodoConfigError';
  }
}

class DodoClient {
  private readonly readConfig: () => DodoConfig;
  private readonly factory: (config: DodoConfig) => DodoPayments;
  private sdk: DodoPayments | null = null;

  constructor(readConfig: () => DodoConfig, factory: (config: DodoConfig) => DodoPayments) {
    this.readConfig = readConfig;
    this.factory = factory;
  }

  get environment() {
    return this.readConfig().environment;
  }

  private client(): DodoPayments {
    if (!this.sdk) {
      const config = this.readConfig();
      if (!config.apiKey) throw new DodoConfigError('DODO_API_KEY');
      this.sdk = this.factory(config);
    }
    return this.sdk;
  }

  /** Hosted checkout for the PRO product. `metadata.userId` comes back on every subscription and payment webhook. */
  async createProCheckout(input: DodoCheckoutInput): Promise<{ sessionId: string; url: string }> {
    const productId = this.readConfig().proProductId;
    if (!productId) throw new DodoConfigError('DODO_PRO_PRODUCT_ID');
    const customer = 'customerId' in input.customer ? { customer_id: input.customer.customerId } : input.customer;
    const session = await this.client().checkoutSessions.create({
      product_cart: [{ product_id: productId, quantity: 1 }],
      customer,
      metadata: { userId: input.userId },
      return_url: input.returnUrl,
    });
    if (!session.checkout_url) throw new Error('Dodo returned no checkout_url');
    return { sessionId: session.session_id, url: session.checkout_url };
  }

  /**
   * Hosted one-time checkout for a tutoring lesson. The product is pay-what-you-want, so `amount` (smallest currency
   * unit) sets the price: each tutor has their own hourly rate. `metadata.bookingId` comes back on payment webhooks.
   */
  async createTutoringCheckout(input: DodoTutoringCheckoutInput): Promise<{ sessionId: string; url: string }> {
    const productId = this.readConfig().tutoringProductId;
    if (!productId) throw new DodoConfigError('DODO_TUTORING_PRODUCT_ID');
    const session = await this.client().checkoutSessions.create({
      product_cart: [{ product_id: productId, quantity: 1, amount: input.amount }],
      customer: input.customer,
      metadata: { userId: input.userId, bookingId: input.bookingId },
      return_url: input.returnUrl,
    });
    if (!session.checkout_url) throw new Error('Dodo returned no checkout_url');
    return { sessionId: session.session_id, url: session.checkout_url };
  }

  /** One-time customer portal link (cancel, change card, invoices). */
  async createPortalLink(customerId: string, returnUrl: string): Promise<string> {
    const session = await this.client().customers.customerPortal.create(customerId, { return_url: returnUrl });
    return session.link;
  }

  /**
   * Verifies the Standard Webhooks signature (webhook-id / webhook-timestamp / webhook-signature, 5-minute tolerance)
   * against the raw body and returns the parsed event. Throws on a bad signature.
   */
  verifyWebhook(rawBody: string, headers: Record<string, string>): DodoWebhookEvent {
    const key = this.readConfig().webhookSecret;
    if (!key) throw new DodoConfigError('DODO_WEBHOOK_SECRET');
    return this.client().webhooks.unwrap(rawBody, { headers, key });
  }
}

export const createDodoClient = (
  env: Record<string, string | undefined>,
  factory: (config: DodoConfig) => DodoPayments = (config) =>
    new DodoPayments({ bearerToken: config.apiKey, environment: config.environment, webhookKey: config.webhookSecret ?? null })
) =>
  new DodoClient(
    () => ({
      apiKey: env.DODO_API_KEY,
      webhookSecret: env.DODO_WEBHOOK_SECRET,
      proProductId: env.DODO_PRO_PRODUCT_ID,
      tutoringProductId: env.DODO_TUTORING_PRODUCT_ID,
      environment: env.DODO_ENVIRONMENT === 'live_mode' ? 'live_mode' : 'test_mode',
    }),
    factory
  );

export const dodo = createDodoClient(process.env);
