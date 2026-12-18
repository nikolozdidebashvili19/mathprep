import { NextRequest, NextResponse } from 'next/server';

import { reviewTutorService } from '@/features/tutoring/service/tutoring.service';
import { TutorReviewSchema } from '@/features/tutoring/validations/tutoring.validation';
import { auth } from '@/shared/lib/auth';
import { validateBody } from '@/shared/middleware/validate-body';

type SessionUser = { id?: string; role?: 'admin' | 'user' };

const OBJECT_ID_LENGTH = 24;

/** Admin: approve or reject a tutor application. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ tutorId: string }> }) {
  try {
    const session = await auth();
    const user = session?.user as SessionUser | undefined;
    if (!user?.id) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const { tutorId } = await params;
    if (tutorId.length !== OBJECT_ID_LENGTH) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });

    const validated = await validateBody(req, TutorReviewSchema);
    if (validated instanceof NextResponse) return validated;

    const result = await reviewTutorService(user.role ?? 'user', tutorId, validated.data);
    return NextResponse.json(result.data, { status: result.status });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
