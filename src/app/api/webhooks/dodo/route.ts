import { NextRequest, NextResponse } from 'next/server';

import { handleDodoWebhookService } from '@/features/billing/service/billing.service';
import { dodo, DodoWebhookEvent } from '@/shared/lib/dodo';

/**
 * Dodo Payments webhook. No validateBody here: the signature covers the exact raw bytes, so the body is read as text
 * and verified (Standard Webhooks) before it is parsed. Bad signature → 401; processing error → 500 so Dodo retries.
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const headers = {
    'webhook-id': req.headers.get('webhook-id') ?? '',
    'webhook-signature': req.headers.get('webhook-signature') ?? '',
    'webhook-timestamp': req.headers.get('webhook-timestamp') ?? '',
  };

  let event: DodoWebhookEvent;
  try {
    event = dodo.verifyWebhook(rawBody, headers);
  } catch {
    return NextResponse.json({ error: 'INVALID_SIGNATURE' }, { status: 401 });
  }

  try {
    const result = await handleDodoWebhookService(headers['webhook-id'], event);
    return NextResponse.json(result.data, { status: result.status });
  } catch (error) {
    console.error('[billing] webhook failed', event.type, error);
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
