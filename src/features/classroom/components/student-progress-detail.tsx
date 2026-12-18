import { ArrowLeft, Flame, Zap } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode } from 'react';

import { LeaveClassroomButton } from '@/features/classroom/components/leave-classroom-button';
import { StudentProgressForTeacher } from '@/features/classroom/types/classroom.types';
import { SkillMasteryList } from '@/features/progress/components/skill-mastery-list';
import { WeekStrip } from '@/features/progress/components/week-strip';
import { ExpandableSection } from '@/shared/components/ui/expandable-section';
import { SegmentedBar } from '@/shared/components/ui/segmented-bar';
import { CLASSROOM_COPY, CLASSROOM_STUDENT_COPY as COPY } from '@/shared/const/classroom.const';
import { COURSE_BAR_SEGMENTS, PROGRESS_COPY, PROGRESS_VISIBLE_SKILLS } from '@/shared/const/progress.const';
import { CLASSROOM_ROUTE } from '@/shared/const/routes.const';

const Panel = ({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) => (
  <section className="animate-rise-2 flex flex-col gap-4 rounded-2xl border-2 bg-card p-5">
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-lg">{title}</h2>
      {aside && <span className="text-sm font-extrabold text-muted-foreground">{aside}</span>}
    </div>
    {children}
  </section>
);

/** One student's progress for their teacher: the same pieces the student sees on /progress, plus weak topics. */
export const StudentProgressDetail = ({ student }: { student: StudentProgressForTeacher }) => {
  const { progress } = student;
  const visible = progress.skills.slice(0, PROGRESS_VISIBLE_SKILLS);
  const rest = progress.skills.slice(PROGRESS_VISIBLE_SKILLS);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <Link href={CLASSROOM_ROUTE} className="inline-flex w-fit items-center gap-1 text-sm font-extrabold text-sky hover:underline">
        <ArrowLeft className="size-4" />
        {COPY.back}
      </Link>

      <div className="animate-rise flex flex-col gap-2 rounded-2xl bg-streak p-5 text-white shadow-edge-lg">
        <p className="text-sm font-extrabold opacity-90">{COPY.bannerLabel}</p>
        <h1 className="text-2xl sm:text-3xl">{student.name}</h1>
        <p className="flex flex-wrap items-center gap-4 font-extrabold">
          <span className="inline-flex items-center gap-1">
            <Flame className="size-5" fill="currentColor" />
            {progress.streakDays} {COPY.streakLabel}
          </span>
          <span>
            {COPY.bestStreak}: {progress.bestStreak}
          </span>
          <span className="inline-flex items-center gap-1">
            <Zap className="size-5" fill="currentColor" />
            {progress.xp} {COPY.xp}
          </span>
        </p>
        <p className="text-sm font-bold opacity-90">{progress.activeToday ? CLASSROOM_COPY.activeToday : CLASSROOM_COPY.notActiveToday}</p>
      </div>

      <Panel title={PROGRESS_COPY.weekTitle}>
        <WeekStrip week={progress.week} />
      </Panel>

      <Panel
        title={PROGRESS_COPY.courseTitle}
        aside={progress.course ? PROGRESS_COPY.courseDays(progress.course.daysCompleted, progress.course.durationDays) : undefined}
      >
        {progress.course ? (
          <SegmentedBar
            ratio={progress.course.daysCompleted / progress.course.durationDays}
            segments={COURSE_BAR_SEGMENTS}
            fillClassName="bg-primary"
            label={PROGRESS_COPY.courseTitle}
            valueText={PROGRESS_COPY.courseDays(progress.course.daysCompleted, progress.course.durationDays)}
          />
        ) : (
          <p className="text-sm font-semibold text-muted-foreground">{CLASSROOM_COPY.noCourse}</p>
        )}
      </Panel>

      <Panel title={COPY.weakTitle}>
        {student.weakSkills && student.weakSkills.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {student.weakSkills.map((skill) => (
              <li key={skill.code} className="rounded-xl bg-streak/10 px-3 py-1 text-sm font-extrabold text-streak">
                {skill.nameKa}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm font-semibold text-muted-foreground">{COPY.weakEmpty}</p>
        )}
      </Panel>

      <Panel title={PROGRESS_COPY.masteryTitle}>
        <SkillMasteryList skills={visible} />
        {rest.length > 0 && (
          <ExpandableSection title={PROGRESS_COPY.allSkills} count={progress.skills.length} className="bg-transparent">
            <SkillMasteryList skills={rest} />
          </ExpandableSection>
        )}
      </Panel>

      <LeaveClassroomButton
        memberId={student.memberId}
        label={CLASSROOM_COPY.remove}
        confirmText={CLASSROOM_COPY.removeConfirm}
        errorText={CLASSROOM_COPY.removeError}
        redirectTo={CLASSROOM_ROUTE}
      />
    </div>
  );
};
