import { ChevronRight, Flame, ShieldCheck, Zap } from 'lucide-react';
import Link from 'next/link';

import { CopyCodeButton } from '@/features/classroom/components/copy-code-button';
import { ClassroomStudentRow, ClassroomView } from '@/features/classroom/types/classroom.types';
import { CLASSROOM_COPY } from '@/shared/const/classroom.const';
import { CLASSROOM_STUDENT_ROUTE } from '@/shared/const/routes.const';
import { cn } from '@/shared/lib/utils';

const StudentRow = ({ student }: { student: ClassroomStudentRow }) => (
  <li>
    <Link
      href={`${CLASSROOM_STUDENT_ROUTE}/${student.studentId}`}
      className="flex items-center gap-4 rounded-xl px-2 py-3 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky"
    >
      <span
        aria-hidden="true"
        className={cn('size-3 shrink-0 rounded-full', student.activeToday ? 'bg-primary' : 'bg-muted-foreground/40')}
      />
      <div className="min-w-0 flex-1">
        <p className="font-extrabold">{student.name}</p>
        <p className="text-sm font-semibold text-muted-foreground">
          {student.activeToday ? CLASSROOM_COPY.activeToday : CLASSROOM_COPY.notActiveToday} · {CLASSROOM_COPY.weekActive(student.weekActiveDays)}
        </p>
        <p className="text-xs font-bold text-muted-foreground">
          {student.course ? CLASSROOM_COPY.course(student.course.daysCompleted, student.course.durationDays) : CLASSROOM_COPY.noCourse}
          {student.masteryPercent !== null && ` · ${CLASSROOM_COPY.mastery(student.masteryPercent)}`}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1 text-sm font-extrabold">
        <span className="inline-flex items-center gap-1 text-streak">
          <Flame className="size-4" fill="currentColor" />
          {student.streakDays}
        </span>
        <span className="inline-flex items-center gap-1 text-xp">
          <Zap className="size-4" fill="currentColor" />
          {student.xp}
        </span>
      </div>
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
    </Link>
  </li>
);

/** /classroom, built like the dashboard: the join code banner, then the students (who has not practised today first). */
export const ClassroomOverview = ({ classroom }: { classroom: ClassroomView }) => (
  <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
    <div className="animate-rise">
      <h1 className="text-2xl sm:text-3xl">{classroom.name}</h1>
      {classroom.school && <p className="font-semibold text-muted-foreground">{classroom.school}</p>}
    </div>

    <div
      className={cn(
        'animate-rise animate-rise-1 flex flex-col gap-4 rounded-2xl bg-primary p-5 text-primary-foreground',
        'shadow-edge-primary-lg sm:flex-row sm:items-center'
      )}
    >
      <div className="flex-1">
        <p className="text-sm font-extrabold opacity-80">{CLASSROOM_COPY.codeLabel}</p>
        <p className="font-mono text-4xl font-extrabold tracking-widest">{classroom.joinCode}</p>
        <p className="mt-1 text-sm font-semibold opacity-90">{CLASSROOM_COPY.codeHint}</p>
      </div>
      <CopyCodeButton code={classroom.joinCode} />
    </div>

    <section className="animate-rise-2 flex flex-col gap-2 rounded-2xl border-2 bg-card p-4">
      <div className="flex items-center justify-between gap-3 px-2">
        <h2 className="text-lg">{CLASSROOM_COPY.studentsTitle}</h2>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm font-extrabold text-muted-foreground">{classroom.students.length}</span>
      </div>
      {classroom.students.length === 0 ? (
        <p className="px-2 py-3 text-sm font-semibold text-muted-foreground">{CLASSROOM_COPY.studentsEmpty}</p>
      ) : (
        <ul className="flex flex-col divide-y-2">
          {classroom.students.map((student) => (
            <StudentRow key={student.memberId} student={student} />
          ))}
        </ul>
      )}
    </section>

    <p className="flex items-start gap-2 text-xs font-semibold text-muted-foreground">
      <ShieldCheck className="size-4 shrink-0" />
      {CLASSROOM_COPY.privacyNote}
    </p>
  </div>
);
