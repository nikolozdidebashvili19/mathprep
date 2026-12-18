import { Clock, Video } from 'lucide-react';

import { StudentLessonRow } from '@/features/tutoring/types/tutoring.types';
import { Button } from '@/shared/components/ui/button';
import { BOOKING_STATUS_LABELS, LESSON_TIME_ZONE, TUTORS_COPY } from '@/shared/const/tutoring.const';
import { cn } from '@/shared/lib/utils';
import { formatDateTimeInZone, formatMoney } from '@/shared/utils/format';

/** The student's booked lessons; a paid one has the "join Google Meet" button. */
export const MyLessonsList = ({ lessons }: { lessons: StudentLessonRow[] }) =>
  lessons.length === 0 ? (
    <p className="text-sm font-semibold text-muted-foreground">{TUTORS_COPY.myLessonsEmpty}</p>
  ) : (
    <ul className="flex flex-col divide-y-2">
      {lessons.map((lesson) => (
        <li key={lesson.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-extrabold">{lesson.tutorName}</p>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
              <Clock className="size-4" />
              {formatDateTimeInZone(lesson.startsAt, LESSON_TIME_ZONE)} · {TUTORS_COPY.hourOption(lesson.hours)} ·{' '}
              {formatMoney(lesson.amount, lesson.currency)}
            </p>
            <p className={cn('text-xs font-extrabold', lesson.status === 'paid' ? 'text-primary' : 'text-muted-foreground')}>
              {BOOKING_STATUS_LABELS[lesson.status]}
            </p>
          </div>
          {lesson.meetLink ? (
            <Button asChild variant="sky" size="sm" className="shrink-0">
              <a href={lesson.meetLink} target="_blank" rel="noopener noreferrer">
                <Video className="size-4" />
                {TUTORS_COPY.joinMeet}
              </a>
            </Button>
          ) : (
            <p className="text-xs font-bold text-muted-foreground">{TUTORS_COPY.awaitingPayment}</p>
          )}
        </li>
      ))}
    </ul>
  );
