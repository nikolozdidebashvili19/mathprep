import { randomInt } from 'crypto';

import { userRepository } from '@/features/auth/repository/user.repository';
import { classroomMemberRepository } from '@/features/classroom/repository/classroom-member.repository';
import { classroomRepository } from '@/features/classroom/repository/classroom.repository';
import {
  ClassroomStudentRow,
  ClassroomView,
  CreateClassroomResult,
  JoinClassroomResult,
  LeaveClassroomResult,
  MyTeacherRow,
  StudentProgressForTeacher,
} from '@/features/classroom/types/classroom.types';
import { CreateClassroomType } from '@/features/classroom/validations/classroom.validation';
import { getLatestWeakSkillsService } from '@/features/diagnostic/service/report.service';
import { getProgressService } from '@/features/progress/service/progress.service';
import { ProgressView } from '@/features/progress/types/progress.types';
import {
  JOIN_CODE_ALPHABET,
  JOIN_CODE_ATTEMPTS,
  JOIN_CODE_LENGTH,
  MAX_STUDENTS_PER_CLASS,
  MAX_TEACHERS_PER_STUDENT,
} from '@/shared/const/classroom.const';
import { ServiceResult } from '@/shared/types/common';

const DUPLICATE_KEY = 11000;

const isDuplicateKey = (error: unknown) => (error as { code?: number } | null)?.code === DUPLICATE_KEY;

export const generateJoinCode = (pick: (max: number) => number = randomInt) =>
  Array.from({ length: JOIN_CODE_LENGTH }, () => JOIN_CODE_ALPHABET[pick(JOIN_CODE_ALPHABET.length)]).join('');

/** Average mastery (0–100) over the skills the student has evidence on. */
export const masteryPercent = (progress: ProgressView): number | null => {
  const tested = progress.skills.filter((s) => s.observations > 0);
  if (tested.length === 0) return null;
  return Math.round((tested.reduce((sum, s) => sum + s.value, 0) / tested.length) * 100);
};

/**
 * Teacher sign-up: creates the teacher's class with a fresh join code and marks the user as a teacher (so they skip
 * the student onboarding). One class per teacher; a second call returns 409.
 */
export async function createClassroomService(teacherId: string, input: CreateClassroomType): Promise<ServiceResult<CreateClassroomResult>> {
  const [user, existing] = await Promise.all([userRepository.findById(teacherId), classroomRepository.findByTeacher(teacherId)]);
  if (!user) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (existing) return { data: { error: 'ALREADY_EXISTS' }, status: 409 };

  for (let attempt = 0; attempt < JOIN_CODE_ATTEMPTS; attempt += 1) {
    const joinCode = generateJoinCode();
    try {
      const id = await classroomRepository.create({ teacherId, name: input.name, school: input.school, joinCode });
      if (!user.isTeacher) await userRepository.updateById(teacherId, { isTeacher: true });
      return { data: { id, joinCode }, status: 201 };
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
      // Either the code was taken (try another) or a parallel request created the class already.
      if (await classroomRepository.findByTeacher(teacherId)) return { data: { error: 'ALREADY_EXISTS' }, status: 409 };
    }
  }
  return { data: { error: 'CODE_GENERATION_FAILED' }, status: 503 };
}

/** /classroom; null when the teacher has no class yet (the page sends them to the setup form). */
export async function getClassroomService(teacherId: string, now = new Date()): Promise<ClassroomView | null> {
  const classroom = await classroomRepository.findByTeacher(teacherId);
  if (!classroom) return null;

  const members = await classroomMemberRepository.findByClassroom(classroom._id.toString());
  const studentIds = members.map((m) => m.studentId.toString());
  const [students, progresses] = await Promise.all([
    userRepository.findByIds(studentIds),
    Promise.all(studentIds.map((id) => getProgressService(id, now))),
  ]);
  const nameOf = new Map(students.map((s) => [s._id.toString(), s.name]));

  const rows: ClassroomStudentRow[] = members.map((m, i) => {
    const p = progresses[i];
    return {
      memberId: m._id.toString(),
      studentId: studentIds[i],
      name: nameOf.get(studentIds[i]) ?? '—',
      streakDays: p.streakDays,
      activeToday: p.activeToday,
      weekActiveDays: p.week.filter((d) => d.active).length,
      xp: p.xp,
      course: p.course ? { daysCompleted: p.course.daysCompleted, durationDays: p.course.durationDays } : null,
      masteryPercent: masteryPercent(p),
    };
  });

  return {
    name: classroom.name,
    school: classroom.school ?? '',
    joinCode: classroom.joinCode,
    // Students who did not practise today first, so the teacher sees who needs a nudge.
    students: rows.sort((a, b) => Number(a.activeToday) - Number(b.activeToday) || a.name.localeCompare(b.name, 'ka')),
  };
}

/** One student's progress for their teacher. 404 unless the student shares progress with this teacher's class. */
export async function getStudentProgressForTeacherService(
  teacherId: string,
  studentId: string,
  now = new Date()
): Promise<ServiceResult<StudentProgressForTeacher>> {
  const classroom = await classroomRepository.findByTeacher(teacherId);
  if (!classroom) return { data: { error: 'NOT_FOUND' }, status: 404 };
  const member = await classroomMemberRepository.findOne(classroom._id.toString(), studentId);
  if (!member) return { data: { error: 'NOT_FOUND' }, status: 404 };

  const [student, progress, latest] = await Promise.all([
    userRepository.findById(studentId),
    getProgressService(studentId, now),
    getLatestWeakSkillsService(studentId),
  ]);
  return {
    data: { memberId: member._id.toString(), name: student?.name ?? '—', progress, weakSkills: latest ? latest.weak : null },
    status: 200,
  };
}

/** Student: share progress with the teacher whose class has this code. */
export async function joinClassroomService(studentId: string, code: string): Promise<ServiceResult<JoinClassroomResult>> {
  const classroom = await classroomRepository.findByJoinCode(code);
  if (!classroom) return { data: { error: 'CODE_NOT_FOUND' }, status: 404 };
  const classroomId = classroom._id.toString();
  if (classroom.teacherId.toString() === studentId) return { data: { error: 'OWN_CLASS' }, status: 400 };

  const [existing, mine, classSize] = await Promise.all([
    classroomMemberRepository.findOne(classroomId, studentId),
    classroomMemberRepository.findByStudent(studentId),
    classroomMemberRepository.countByClassroom(classroomId),
  ]);
  if (existing) return { data: { error: 'ALREADY_JOINED' }, status: 409 };
  if (mine.length >= MAX_TEACHERS_PER_STUDENT) return { data: { error: 'TOO_MANY_TEACHERS' }, status: 400 };
  if (classSize >= MAX_STUDENTS_PER_CLASS) return { data: { error: 'CLASS_FULL' }, status: 400 };

  try {
    const memberId = await classroomMemberRepository.create({ classroomId, teacherId: classroom.teacherId.toString(), studentId });
    return { data: { memberId }, status: 201 };
  } catch (error) {
    if (isDuplicateKey(error)) return { data: { error: 'ALREADY_JOINED' }, status: 409 };
    throw error;
  }
}

/** The teachers a student shares progress with. */
export async function getMyTeachersService(studentId: string): Promise<MyTeacherRow[]> {
  const members = await classroomMemberRepository.findByStudent(studentId);
  if (members.length === 0) return [];
  const [classrooms, teachers] = await Promise.all([
    classroomRepository.findByIds(members.map((m) => m.classroomId.toString())),
    userRepository.findByIds(members.map((m) => m.teacherId.toString())),
  ]);
  const classOf = new Map(classrooms.map((c) => [c._id.toString(), c]));
  const teacherName = new Map(teachers.map((t) => [t._id.toString(), t.name]));
  return members.map((m) => {
    const classroom = classOf.get(m.classroomId.toString());
    return {
      memberId: m._id.toString(),
      teacherName: teacherName.get(m.teacherId.toString()) ?? '—',
      className: classroom?.name ?? '—',
      school: classroom?.school ?? '',
    };
  });
}

/** Stops the sharing. Either side may do it: the student ("stop sharing") or the teacher ("remove from class"). */
export async function leaveClassroomService(userId: string, memberId: string): Promise<ServiceResult<LeaveClassroomResult>> {
  const member = await classroomMemberRepository.findById(memberId);
  if (!member) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (member.studentId.toString() !== userId && member.teacherId.toString() !== userId) return { data: { error: 'FORBIDDEN' }, status: 403 };
  await classroomMemberRepository.deleteById(memberId);
  return { data: { removed: true }, status: 200 };
}
