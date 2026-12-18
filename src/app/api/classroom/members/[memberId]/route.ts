import { NextRequest, NextResponse } from 'next/server';

import { leaveClassroomService } from '@/features/classroom/service/classroom.service';
import { auth } from '@/shared/lib/auth';

type SessionUser = { id?: string };

const OBJECT_ID_LENGTH = 24;

/** Stops a student sharing progress with a class: the student leaves, or the teacher removes them. */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ memberId: string }> }) {
  try {
    const session = await auth();
    const userId = (session?.user as SessionUser | undefined)?.id;
    if (!userId) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const { memberId } = await params;
    if (memberId.length !== OBJECT_ID_LENGTH) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });

    const result = await leaveClassroomService(userId, memberId);
    return NextResponse.json(result.data, { status: result.status });
  } catch {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
