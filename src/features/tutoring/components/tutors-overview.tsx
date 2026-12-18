import { Info, ShieldCheck, Video } from 'lucide-react';
import Link from 'next/link';

import { MyLessonsList } from '@/features/tutoring/components/my-lessons-list';
import { TutorApplicationReview } from '@/features/tutoring/components/tutor-application-review';
import { TutorCard } from '@/features/tutoring/components/tutor-card';
import { TutorsPageData } from '@/features/tutoring/types/tutoring.types';
import { ExpandableSection } from '@/shared/components/ui/expandable-section';
import { TEACH_APPLY_ROUTE } from '@/shared/const/routes.const';
import { TUTORS_COPY } from '@/shared/const/tutoring.const';
import { cn } from '@/shared/lib/utils';

type TutorsOverviewProps = {
  data: TutorsPageData;
  /** Back from Dodo checkout: the webhook may not have arrived yet. */
  bookingReturned: boolean;
};

/**
 * /tutors, built like the dashboard: one banner, the list of math tutors, then the student's lessons (and the admin
 * queue) in fold-out rows.
 */
export const TutorsOverview = ({ data, bookingReturned }: TutorsOverviewProps) => (
  <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
    <h1 className="animate-rise text-2xl sm:text-3xl">{TUTORS_COPY.pageTitle}</h1>

    {bookingReturned && (
      <p className="flex items-start gap-2 rounded-2xl bg-sky/10 p-4 text-sm font-bold text-sky">
        <Info className="size-5 shrink-0" />
        {TUTORS_COPY.bookingReturned}
      </p>
    )}

    <div className={cn('animate-rise animate-rise-1 flex items-start gap-4 rounded-2xl bg-primary p-5 text-primary-foreground', 'shadow-edge-primary-lg')}>
      <Video className="mt-1 size-8 shrink-0" />
      <div>
        <p className="text-sm font-extrabold opacity-80">{TUTORS_COPY.bannerLabel}</p>
        <h2 className="text-xl">{TUTORS_COPY.bannerTitle}</h2>
        <p className="mt-1 text-sm font-semibold opacity-90">{TUTORS_COPY.bannerBody}</p>
      </div>
    </div>

    <section className="animate-rise-2 flex flex-col gap-3">
      <h2 className="text-lg">{TUTORS_COPY.listTitle}</h2>
      {data.tutors.length === 0 ? (
        <p className="rounded-2xl border-2 bg-card p-4 text-sm font-semibold text-muted-foreground">{TUTORS_COPY.empty}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.tutors.map((tutor) => (
            <TutorCard key={tutor.id} tutor={tutor} bookable={tutor.id !== data.ownTutorId} />
          ))}
        </ul>
      )}
    </section>

    <div className="animate-rise-2 flex flex-col gap-3">
      <ExpandableSection title={TUTORS_COPY.myLessonsTitle} count={data.lessons.length} defaultOpen={bookingReturned}>
        <MyLessonsList lessons={data.lessons} />
      </ExpandableSection>
      {data.pendingApplications && (
        <ExpandableSection title={TUTORS_COPY.reviewTitle} count={data.pendingApplications.length}>
          <TutorApplicationReview applications={data.pendingApplications} />
        </ExpandableSection>
      )}
    </div>

    <Link href={TEACH_APPLY_ROUTE} className="text-center text-sm font-extrabold text-sky hover:underline">
      {TUTORS_COPY.becomeTutor}
    </Link>

    <p className="flex items-start gap-2 text-xs font-semibold text-muted-foreground">
      <ShieldCheck className="size-4 shrink-0" />
      {TUTORS_COPY.secureNote}
    </p>
  </div>
);
