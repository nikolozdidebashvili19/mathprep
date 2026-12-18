import { ProgressView } from '@/features/progress/types/progress.types';

/** One student in the teacher's class list. */
export type ClassroomStudentRow = {
  memberId: string;
  studentId: string;
  name: string;
  streakDays: number;
  activeToday: boolean;
  weekActiveDays: number;
  xp: number;
  course: { daysCompleted: number; durationDays: number } | null;
  /** Average mastery (0–100) over the skills with evidence; null before any. */
  masteryPercent: number | null;
};

/** /classroom: the class, its join code and the students sharing their progress. */
export type ClassroomView = {
  name: string;
  school: string;
  joinCode: string;
  students: ClassroomStudentRow[];
};

/** /classroom/students/[studentId]: one student's progress, as the teacher sees it. */
export type StudentProgressForTeacher = {
  memberId: string;
  name: string;
  progress: ProgressView;
  /** Weak skills of the latest diagnostic; null when the student has not taken one. */
  weakSkills: { code: string; nameKa: string }[] | null;
};

/** A teacher the student shares progress with (/progress → "my teachers"). */
export type MyTeacherRow = {
  memberId: string;
  teacherName: string;
  className: string;
  school: string;
};

export type CreateClassroomResult = { id: string; joinCode: string };
export type JoinClassroomResult = { memberId: string };
export type LeaveClassroomResult = { removed: true };
