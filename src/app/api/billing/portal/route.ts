import { NextRequest, NextResponse } from 'next/server';

import { createPortalService } from '@/features/billing/service/billing.service';
import { PortalSchema } from '@/features/billing/validations/billing.validation';
import { auth } from '@/shared/lib/auth';
import { validateBody } from '@/shared/middleware/validate-body';

type SessionUser = { id?: string };

/** One-time Dodo customer portal link (cancel, change card, invoices). */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const userId = (session?.user as SessionUser | undefined)?.id;
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const validated = await validateBody(req, PortalSchema);
    if (validated instanceof NextResponse) return validated;

    const result = await createPortalService(userId, process.env.NEXTAUTH_URL ?? req.nextUrl.origin);
    return NextResponse.json(result.data, { status: result.status });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
