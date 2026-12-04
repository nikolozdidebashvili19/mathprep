import { NextRequest, NextResponse } from 'next/server';

import { createCheckoutService } from '@/features/billing/service/billing.service';
import { CheckoutSchema } from '@/features/billing/validations/billing.validation';
import { auth } from '@/shared/lib/auth';
import { validateBody } from '@/shared/middleware/validate-body';

type SessionUser = { id?: string };

/** Starts a Dodo checkout for PRO and returns its hosted URL. */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const userId = (session?.user as SessionUser | undefined)?.id;
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const validated = await validateBody(req, CheckoutSchema);
    if (validated instanceof NextResponse) return validated;

    const result = await createCheckoutService(userId, process.env.NEXTAUTH_URL ?? req.nextUrl.origin);
    return NextResponse.json(result.data, { status: result.status });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
