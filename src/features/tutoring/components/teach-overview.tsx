import { CircleCheck, Clock, Hourglass, Pencil, XCircle } from 'lucide-react';
import Link from 'next/link';

import { TeachPageData } from '@/features/tutoring/types/tutoring.types';
import { Button } from '@/shared/components/ui/button';
import { ExpandableSection } from '@/shared/components/ui/expandable-section';
import { TEACH_APPLY_ROUTE } from '@/shared/const/routes.const';
import {
  LESSON_TIME_ZONE,
  TEACH_COPY,
  TUTOR_APPLICATION_COPY,
  TUTOR_STATUS_LABELS,
  TUTORING_CURRENCY,
  TUTORS_COPY,
} from '@/shared/const/tutoring.const';
import { cn } from '@/shared/lib/utils';
import { formatDateTimeInZone, formatMoney } from '@/shared/utils/format';

const BANNER = {
  pending: { title: TEACH_COPY.pendingTitle, body: TEACH_COPY.pendingBody, Icon: Hourglass, tone: 'bg-sky text-sky-foreground shadow-edge-sky' },
  approved: {
    title: TEACH_COPY.approvedTitle,
    body: TEACH_COPY.approvedBody,
    Icon: CircleCheck,
    tone: 'bg-primary text-primary-foreground shadow-edge-primary-lg',
  },
  rejected: { title: TEACH_COPY.rejectedTitle, body: TEACH_COPY.rejectedBody, Icon: XCircle, tone: 'bg-destructive text-white shadow-edge-destructive' },
} as const;

/** /teach: the application status, paid lessons, and the profile (fold-out) with an edit link. */
export const TeachOverview = ({ data }: { data: TeachPageData }) => {
  const banner = BANNER[data.status];
  const { profile } = data;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="animate-rise text-2xl sm:text-3xl">{TEACH_COPY.pageTitle}</h1>

      <div className={cn('animate-rise animate-rise-1 flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center', banner.tone)}>
        <banner.Icon className="size-8 shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-extrabold opacity-80">
            {TEACH_COPY.statusLabel}: {TUTOR_STATUS_LABELS[data.status]}
          </p>
          <h2 className="text-xl">{banner.title}</h2>
          <p className="mt-1 text-sm font-semibold opacity-90">{banner.body}</p>
        </div>
        <Button asChild variant="outline" className="shrink-0">
          <Link href={TEACH_APPLY_ROUTE}>
            <Pencil className="size-4" />
            {TEACH_COPY.editProfile}
          </Link>
        </Button>
      </div>

      <section className="animate-rise-2 flex flex-col gap-3 rounded-2xl border-2 bg-card p-4">
        <h2 className="text-lg">{TEACH_COPY.lessonsTitle}</h2>
        {data.lessons.length === 0 ? (
          <p className="text-sm font-semibold text-muted-foreground">{TEACH_COPY.lessonsEmpty}</p>
        ) : (
          <ul className="flex flex-col divide-y-2">
            {data.lessons.map((lesson) => (
              <li key={lesson.id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="font-extrabold">{lesson.studentName}</p>
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
                    <Clock className="size-4" />
                    {formatDateTimeInZone(lesson.startsAt, LESSON_TIME_ZONE)} · {TUTORS_COPY.hourOption(lesson.hours)}
                  </p>
                </div>
                <span className="shrink-0 font-extrabold text-primary">{formatMoney(lesson.amount, lesson.currency)}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs font-semibold text-muted-foreground">{TEACH_COPY.payoutNote}</p>
      </section>

      <ExpandableSection title={TEACH_COPY.profileTitle} className="animate-rise-2">
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          {[
            [TUTOR_APPLICATION_COPY.subjectLabel, TUTOR_APPLICATION_COPY.subjectValue],
            [TUTOR_APPLICATION_COPY.fullName, profile.fullName],
            [TUTOR_APPLICATION_COPY.age, String(profile.age)],
            [TUTOR_APPLICATION_COPY.experienceYears, String(profile.experienceYears)],
            [TUTOR_APPLICATION_COPY.qualification, profile.qualification],
            [TUTOR_APPLICATION_COPY.phone, profile.phone],
            [TUTOR_APPLICATION_COPY.hourlyRate, formatMoney(profile.hourlyRate * 100, TUTORING_CURRENCY)],
            [TUTOR_APPLICATION_COPY.meetLink, profile.meetLink],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="font-bold text-muted-foreground">{label}</dt>
              <dd className="wrap-break-word font-extrabold">{value}</dd>
            </div>
          ))}
          <div className="sm:col-span-2">
            <dt className="font-bold text-muted-foreground">{TUTOR_APPLICATION_COPY.experience}</dt>
            <dd className="whitespace-pre-line font-semibold">{profile.experience}</dd>
          </div>
        </dl>
      </ExpandableSection>
    </div>
  );
};
