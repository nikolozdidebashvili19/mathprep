import { notFound } from 'next/navigation';

import { StudentProgressDetail } from '@/features/classroom/components/student-progress-detail';
import { getStudentProgressForTeacherService } from '@/features/classroom/service/classroom.service';
import { auth } from '@/shared/lib/auth';

type SessionUser = { id?: string };

const OBJECT_ID_LENGTH = 24;

export default async function ClassroomStudentPage({ params }: { params: Promise<{ studentId: string }> }) {
  const [session, { studentId }] = await Promise.all([auth(), params]);
  const teacherId = (session?.user as SessionUser | undefined)?.id ?? '';
  if (studentId.length !== OBJECT_ID_LENGTH) notFound();

  const result = await getStudentProgressForTeacherService(teacherId, studentId);
  if (result.status !== 200 || 'error' in result.data) notFound();

  return <StudentProgressDetail student={result.data} />;
}
