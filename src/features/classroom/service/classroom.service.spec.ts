import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/auth/repository/user.repository', () => ({
  userRepository: { findById: vi.fn(), findByIds: vi.fn(), updateById: vi.fn() },
}));
vi.mock('@/features/classroom/repository/classroom.repository', () => ({
  classroomRepository: { findByTeacher: vi.fn(), findByJoinCode: vi.fn(), findByIds: vi.fn(), create: vi.fn() },
}));
vi.mock('@/features/classroom/repository/classroom-member.repository', () => ({
  classroomMemberRepository: {
    create: vi.fn(),
    findById: vi.fn(),
    findByClassroom: vi.fn(),
    findByStudent: vi.fn(),
    findOne: vi.fn(),
    countByClassroom: vi.fn(),
    deleteById: vi.fn(),
  },
}));
vi.mock('@/features/progress/service/progress.service', () => ({ getProgressService: vi.fn() }));
vi.mock('@/features/diagnostic/service/report.service', () => ({ getLatestWeakSkillsService: vi.fn() }));

import { userRepository } from '@/features/auth/repository/user.repository';
import { UserDocument } from '@/features/auth/schema/user.schema';
import { classroomMemberRepository } from '@/features/classroom/repository/classroom-member.repository';
import { classroomRepository } from '@/features/classroom/repository/classroom.repository';
import { ClassroomMemberDocument } from '@/features/classroom/schema/classroom-member.schema';
import { ClassroomDocument } from '@/features/classroom/schema/classroom.schema';
import {
  createClassroomService,
  generateJoinCode,
  getClassroomService,
  getMyTeachersService,
  getStudentProgressForTeacherService,
  joinClassroomService,
  leaveClassroomService,
  masteryPercent,
} from '@/features/classroom/service/classroom.service';
import { JoinClassroomSchema } from '@/features/classroom/validations/classroom.validation';
import { getLatestWeakSkillsService } from '@/features/diagnostic/service/report.service';
import { getProgressService } from '@/features/progress/service/progress.service';
import { ProgressView } from '@/features/progress/types/progress.types';
import { JOIN_CODE_ALPHABET, MAX_TEACHERS_PER_STUDENT } from '@/shared/const/classroom.const';

const TEACHER = '64b000000000000000000001';
const STUDENT = '64b000000000000000000002';
const OTHER = '64b000000000000000000003';
const CLASS = '64b0000000000000000000cc';
const MEMBER = '64b0000000000000000000dd';

const classrooms = vi.mocked(classroomRepository);
const members = vi.mocked(classroomMemberRepository);
const users = vi.mocked(userRepository);

const classroom = (over: Partial<ClassroomDocument> = {}): ClassroomDocument =>
  ({ _id: new Types.ObjectId(CLASS), teacherId: new Types.ObjectId(TEACHER), name: 'მე-12 ა', school: '51-ე სკოლა', joinCode: 'K7M2QX', ...over }) as ClassroomDocument;

const member = (studentId = STUDENT, over: Partial<ClassroomMemberDocument> = {}): ClassroomMemberDocument =>
  ({
    _id: new Types.ObjectId(MEMBER),
    classroomId: new Types.ObjectId(CLASS),
    teacherId: new Types.ObjectId(TEACHER),
    studentId: new Types.ObjectId(studentId),
    ...over,
  }) as ClassroomMemberDocument;

const progress = (over: Partial<ProgressView> = {}): ProgressView => ({
  streakDays: 3,
  bestStreak: 5,
  activeToday: true,
  xp: 120,
  week: [
    { key: 'a', active: true, today: false, future: false },
    { key: 'b', active: false, today: false, future: false },
    { key: 'c', active: true, today: true, future: false },
  ],
  course: { daysCompleted: 4, durationDays: 30, todayIndex: 5 },
  skills: [
    { code: 'N1', nameKa: 'რიცხვები', value: 0.8, observations: 4 },
    { code: 'G1', nameKa: 'სამკუთხედი', value: 0.4, observations: 2 },
    { code: 'A1', nameKa: 'განტოლება', value: 0, observations: 0 },
  ],
  ...over,
});

const duplicateKey = () => Object.assign(new Error('E11000'), { code: 11000 });

beforeEach(() => {
  vi.clearAllMocks();
  users.findById.mockResolvedValue({ _id: new Types.ObjectId(TEACHER), name: 'მასწ.', isTeacher: false } as UserDocument);
  classrooms.findByTeacher.mockResolvedValue(null);
  classrooms.findByJoinCode.mockResolvedValue(classroom());
  members.findOne.mockResolvedValue(null);
  members.findByStudent.mockResolvedValue([]);
  members.countByClassroom.mockResolvedValue(0);
  members.create.mockResolvedValue(MEMBER);
});

describe('join codes', () => {
  it('are 6 characters from the unambiguous alphabet', () => {
    const code = generateJoinCode();
    expect(code).toHaveLength(6);
    expect([...code].every((c) => JOIN_CODE_ALPHABET.includes(c))).toBe(true);
    expect(generateJoinCode(() => 0)).toBe('AAAAAA');
  });

  it('students may type them with spaces and in lower case', () => {
    expect(JoinClassroomSchema.parse({ code: ' k7m 2qx ' })).toEqual({ code: 'K7M2QX' });
    expect(JoinClassroomSchema.safeParse({ code: 'K7M' }).success).toBe(false);
  });
});

describe('createClassroomService', () => {
  it('creates the class, marks the user a teacher and returns the code', async () => {
    classrooms.create.mockResolvedValue(CLASS);
    const result = await createClassroomService(TEACHER, { name: 'მე-12 ა', school: '' });
    expect(result.status).toBe(201);
    expect(result.data).toEqual({ id: CLASS, joinCode: expect.stringMatching(/^[A-Z2-9]{6}$/) });
    expect(users.updateById).toHaveBeenCalledWith(TEACHER, { isTeacher: true });
  });

  it('retries when the random code is taken; one class per teacher', async () => {
    classrooms.create.mockRejectedValueOnce(duplicateKey()).mockResolvedValueOnce(CLASS);
    expect((await createClassroomService(TEACHER, { name: 'x1', school: '' })).status).toBe(201);
    expect(classrooms.create).toHaveBeenCalledTimes(2);

    classrooms.findByTeacher.mockResolvedValue(classroom());
    expect(await createClassroomService(TEACHER, { name: 'x2', school: '' })).toEqual({ data: { error: 'ALREADY_EXISTS' }, status: 409 });
  });
});

describe('joinClassroomService', () => {
  it('links the student to the class with this code', async () => {
    expect(await joinClassroomService(STUDENT, 'K7M2QX')).toEqual({ data: { memberId: MEMBER }, status: 201 });
    expect(members.create).toHaveBeenCalledWith({ classroomId: CLASS, teacherId: TEACHER, studentId: STUDENT });
  });

  it('refuses unknown codes, own class, a second join, too many teachers and full classes', async () => {
    classrooms.findByJoinCode.mockResolvedValueOnce(null);
    expect((await joinClassroomService(STUDENT, 'ZZZZZZ')).data).toEqual({ error: 'CODE_NOT_FOUND' });
    expect((await joinClassroomService(TEACHER, 'K7M2QX')).data).toEqual({ error: 'OWN_CLASS' });
    members.findOne.mockResolvedValueOnce(member());
    expect((await joinClassroomService(STUDENT, 'K7M2QX')).data).toEqual({ error: 'ALREADY_JOINED' });
    members.findByStudent.mockResolvedValueOnce(Array.from({ length: MAX_TEACHERS_PER_STUDENT }, () => member()));
    expect((await joinClassroomService(STUDENT, 'K7M2QX')).data).toEqual({ error: 'TOO_MANY_TEACHERS' });
    members.countByClassroom.mockResolvedValueOnce(60);
    expect((await joinClassroomService(STUDENT, 'K7M2QX')).data).toEqual({ error: 'CLASS_FULL' });
    expect(members.create).not.toHaveBeenCalled();
  });
});

describe('getClassroomService', () => {
  it('summarises each student; who did not practise today comes first', async () => {
    classrooms.findByTeacher.mockResolvedValue(classroom());
    members.findByClassroom.mockResolvedValue([member(STUDENT), member(OTHER, { _id: new Types.ObjectId() })]);
    users.findByIds.mockResolvedValue([
      { _id: new Types.ObjectId(STUDENT), name: 'ანა' } as UserDocument,
      { _id: new Types.ObjectId(OTHER), name: 'ბექა' } as UserDocument,
    ]);
    vi.mocked(getProgressService).mockImplementation(async (id) => (id === OTHER ? progress({ activeToday: false, course: null }) : progress()));

    const view = await getClassroomService(TEACHER);

    expect(view?.joinCode).toBe('K7M2QX');
    expect(view?.students.map((s) => s.name)).toEqual(['ბექა', 'ანა']);
    expect(view?.students[1]).toMatchObject({ streakDays: 3, weekActiveDays: 2, xp: 120, course: { daysCompleted: 4, durationDays: 30 }, masteryPercent: 60 });
    expect(view?.students[0].course).toBeNull();
  });

  it('is null before the teacher creates a class', async () => {
    expect(await getClassroomService(TEACHER)).toBeNull();
  });
});

describe('getStudentProgressForTeacherService', () => {
  it('only for students in the teacher’s class', async () => {
    expect((await getStudentProgressForTeacherService(TEACHER, STUDENT)).status).toBe(404);
    classrooms.findByTeacher.mockResolvedValue(classroom());
    expect((await getStudentProgressForTeacherService(TEACHER, STUDENT)).status).toBe(404);
    expect(getProgressService).not.toHaveBeenCalled();

    members.findOne.mockResolvedValue(member());
    users.findById.mockResolvedValue({ _id: new Types.ObjectId(STUDENT), name: 'ანა' } as UserDocument);
    vi.mocked(getProgressService).mockResolvedValue(progress());
    vi.mocked(getLatestWeakSkillsService).mockResolvedValue({ sessionId: 's', weak: [{ code: 'G1', nameKa: 'სამკუთხედი' }] });
    const result = await getStudentProgressForTeacherService(TEACHER, STUDENT);
    expect(result.status).toBe(200);
    expect(result.data).toMatchObject({ memberId: MEMBER, name: 'ანა', weakSkills: [{ code: 'G1', nameKa: 'სამკუთხედი' }] });
  });
});

describe('leaveClassroomService / getMyTeachersService', () => {
  it('the student or the teacher may end the sharing; nobody else', async () => {
    members.findById.mockResolvedValue(member());
    expect((await leaveClassroomService(OTHER, MEMBER)).status).toBe(403);
    expect((await leaveClassroomService(STUDENT, MEMBER)).status).toBe(200);
    expect((await leaveClassroomService(TEACHER, MEMBER)).status).toBe(200);
    expect(members.deleteById).toHaveBeenCalledTimes(2);
  });

  it('lists the student’s teachers with class and school', async () => {
    members.findByStudent.mockResolvedValue([member()]);
    classrooms.findByIds.mockResolvedValue([classroom()]);
    users.findByIds.mockResolvedValue([{ _id: new Types.ObjectId(TEACHER), name: 'ნინო მასწ.' } as UserDocument]);
    expect(await getMyTeachersService(STUDENT)).toEqual([{ memberId: MEMBER, teacherName: 'ნინო მასწ.', className: 'მე-12 ა', school: '51-ე სკოლა' }]);
  });
});

describe('masteryPercent', () => {
  it('averages only skills with evidence', () => {
    expect(masteryPercent(progress())).toBe(60);
    expect(masteryPercent(progress({ skills: [] }))).toBeNull();
  });
});
