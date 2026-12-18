import { NextRequest, NextResponse } from 'next/server';

import { createBookingService } from '@/features/tutoring/service/tutoring.service';
import { BookingSchema } from '@/features/tutoring/validations/tutoring.validation';
import { auth } from '@/shared/lib/auth';
import { validateBody } from '@/shared/middleware/validate-body';

type SessionUser = { id?: string };

/** Books a lesson with a tutor and returns the Dodo checkout URL (paid per hour). */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const userId = (session?.user as SessionUser | undefined)?.id;
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const validated = await validateBody(req, BookingSchema);
    if (validated instanceof NextResponse) return validated;

    const result = await createBookingService(userId, validated.data, process.env.NEXTAUTH_URL ?? req.nextUrl.origin);
    return NextResponse.json(result.data, { status: result.status });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
