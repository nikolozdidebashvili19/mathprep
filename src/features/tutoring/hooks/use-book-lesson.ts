'use client';
import { useState } from 'react';

import { BookingCheckoutResult } from '@/features/tutoring/types/tutoring.types';
import { BookingFormType } from '@/features/tutoring/validations/tutoring.validation';
import { TUTORS_COPY } from '@/shared/const/tutoring.const';
import { http } from '@/shared/lib/http';

type BookingErrorCode = keyof typeof TUTORS_COPY.errors;

const isBookingErrorCode = (code: string): code is BookingErrorCode => code in TUTORS_COPY.errors;

/** Books a lesson and sends the student to Dodo's hosted payment page. */
export const useBookLesson = (tutorId: string) => {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const book = async ({ startsAtLocal, hours }: BookingFormType) => {
    setPending(true);
    setError(null);
    try {
      // `datetime-local` has no time zone: the browser reads it as the student's local time.
      const startsAt = new Date(startsAtLocal).toISOString();
      const { url } = await http.post<BookingCheckoutResult>('/tutoring/bookings', { tutorId, startsAt, hours });
      // Stays "pending" while the browser leaves for the payment page.
      window.location.assign(url);
    } catch (e) {
      const code = (e as Error).message;
      setError(isBookingErrorCode(code) ? TUTORS_COPY.errors[code] : TUTORS_COPY.errors.default);
      setPending(false);
    }
  };

  return { book, pending, error };
};
