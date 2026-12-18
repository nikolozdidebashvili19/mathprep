import { NextRequest, NextResponse } from 'next/server';

import { applyAsTutorService } from '@/features/tutoring/service/tutoring.service';
import { TutorApplicationSchema } from '@/features/tutoring/validations/tutoring.validation';
import { auth } from '@/shared/lib/auth';
import { validateBody } from '@/shared/middleware/validate-body';

type SessionUser = { id?: string };

/** Tutor registration (math): creates or updates the signed-in user's tutor profile, which then waits for review. */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const userId = (session?.user as SessionUser | undefined)?.id;
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const validated = await validateBody(req, TutorApplicationSchema);
    if (validated instanceof NextResponse) return validated;

    const result = await applyAsTutorService(userId, validated.data);
    return NextResponse.json(result.data, { status: result.status });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
