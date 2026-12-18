import { NextRequest, NextResponse } from 'next/server';

import { joinClassroomService } from '@/features/classroom/service/classroom.service';
import { JoinClassroomSchema } from '@/features/classroom/validations/classroom.validation';
import { auth } from '@/shared/lib/auth';
import { validateBody } from '@/shared/middleware/validate-body';

type SessionUser = { id?: string };

/** Student: share progress with a teacher by their class code. */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const userId = (session?.user as SessionUser | undefined)?.id;
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const validated = await validateBody(req, JoinClassroomSchema);
    if (validated instanceof NextResponse) return validated;

    const result = await joinClassroomService(userId, validated.data.code);
    return NextResponse.json(result.data, { status: result.status });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
