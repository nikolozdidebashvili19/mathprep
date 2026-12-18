'use client';
import { CalendarPlus, GraduationCap } from 'lucide-react';
import { useState } from 'react';

import { BookLessonForm } from '@/features/tutoring/components/book-lesson-form';
import { TutorCard as TutorCardData } from '@/features/tutoring/types/tutoring.types';
import { Button } from '@/shared/components/ui/button';
import { TUTORS_COPY } from '@/shared/const/tutoring.const';

type TutorCardProps = {
  tutor: TutorCardData;
  /** False on the viewer's own card. */
  bookable: boolean;
};

const initialsOf = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

/** One tutor: name, qualification, rate, experience (fold-out), and the booking form behind "book". */
export const TutorCard = ({ tutor, bookable }: TutorCardProps) => {
  const [booking, setBooking] = useState(false);

  return (
    <li className="flex flex-col gap-4 rounded-2xl border-2 bg-card p-4">
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-sky font-extrabold text-sky-foreground shadow-edge-sky"
        >
          {initialsOf(tutor.fullName)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-extrabold">{tutor.fullName}</p>
          <p className="flex items-start gap-1.5 text-sm font-semibold text-muted-foreground">
            <GraduationCap className="mt-0.5 size-4 shrink-0" />
            {tutor.qualification}
          </p>
          <p className="mt-1 text-sm font-bold text-muted-foreground">
            {tutor.experienceYears} {TUTORS_COPY.yearsExperience} · {tutor.age} {TUTORS_COPY.ageSuffix}
          </p>
        </div>
        <p className="shrink-0 rounded-xl bg-primary/10 px-3 py-1 text-right font-extrabold text-primary">
          {tutor.hourlyRate} {TUTORS_COPY.perHour}
        </p>
      </div>

      <details className="group rounded-xl bg-muted px-3 py-2">
        <summary className="cursor-pointer list-none text-sm font-extrabold text-sky">{TUTORS_COPY.about}</summary>
        <p className="mt-2 whitespace-pre-line text-sm font-semibold">{tutor.experience}</p>
      </details>

      {bookable &&
        (booking ? (
          <BookLessonForm tutorId={tutor.id} hourlyRate={tutor.hourlyRate} onCancel={() => setBooking(false)} />
        ) : (
          <Button type="button" variant="sky" onClick={() => setBooking(true)}>
            <CalendarPlus className="size-5" />
            {TUTORS_COPY.book}
          </Button>
        ))}
    </li>
  );
};
