import { NextRequest, NextResponse } from 'next/server';

import { createClassroomService } from '@/features/classroom/service/classroom.service';
import { CreateClassroomSchema } from '@/features/classroom/validations/classroom.validation';
import { auth } from '@/shared/lib/auth';
import { validateBody } from '@/shared/middleware/validate-body';

type SessionUser = { id?: string };

/** Teacher sign-up: creates the signed-in user's class and returns its join code. */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const userId = (session?.user as SessionUser | undefined)?.id;
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const validated = await validateBody(req, CreateClassroomSchema);
    if (validated instanceof NextResponse) return validated;

    const result = await createClassroomService(userId, validated.data);
    return NextResponse.json(result.data, { status: result.status });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
