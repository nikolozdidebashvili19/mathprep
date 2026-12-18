'use client';
import { Check, Loader2, X } from 'lucide-react';

import { useReviewTutor } from '@/features/tutoring/hooks/use-review-tutor';
import { TutorApplicationRow } from '@/features/tutoring/types/tutoring.types';
import { Button } from '@/shared/components/ui/button';
import { TUTORS_COPY } from '@/shared/const/tutoring.const';

const ApplicationItem = ({ application }: { application: TutorApplicationRow }) => {
  const { review, pending, error } = useReviewTutor(application.id);

  return (
    <li className="flex flex-col gap-2 py-3">
      <p className="font-extrabold">
        {application.fullName} · {application.age} {TUTORS_COPY.ageSuffix} · {application.hourlyRate} {TUTORS_COPY.perHour}
      </p>
      <p className="text-sm font-semibold">{application.qualification}</p>
      <p className="text-sm font-semibold text-muted-foreground">
        {application.experienceYears} {TUTORS_COPY.yearsExperience}. {application.experience}
      </p>
      <p className="text-sm font-semibold">
        {TUTORS_COPY.phoneLabel} {application.phone} · {TUTORS_COPY.meetLabel}{' '}
        <a href={application.meetLink} target="_blank" rel="noopener noreferrer" className="text-sky hover:underline">
          {application.meetLink}
        </a>
      </p>
      {error && <p className="text-sm font-bold text-destructive">{error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => void review('rejected')}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <X className="size-4" />}
          {TUTORS_COPY.reject}
        </Button>
        <Button type="button" size="sm" disabled={pending} onClick={() => void review('approved')}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
          {TUTORS_COPY.approve}
        </Button>
      </div>
    </li>
  );
};

/** Admin queue of tutor applications waiting for a decision (phone and Meet link included, for checking). */
export const TutorApplicationReview = ({ applications }: { applications: TutorApplicationRow[] }) =>
  applications.length === 0 ? (
    <p className="text-sm font-semibold text-muted-foreground">{TUTORS_COPY.reviewEmpty}</p>
  ) : (
    <ul className="flex flex-col divide-y-2">
      {applications.map((application) => (
        <ApplicationItem key={application.id} application={application} />
      ))}
    </ul>
  );
