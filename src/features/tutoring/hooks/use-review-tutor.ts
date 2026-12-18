'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { ReviewResult } from '@/features/tutoring/types/tutoring.types';
import { TutorReviewType } from '@/features/tutoring/validations/tutoring.validation';
import { TUTORS_COPY } from '@/shared/const/tutoring.const';
import { http } from '@/shared/lib/http';

/** Admin: approves or rejects one application, then reloads the server data. */
export const useReviewTutor = (tutorId: string) => {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const review = async (status: TutorReviewType['status']) => {
    setPending(true);
    setError(null);
    try {
      await http.patch<ReviewResult>(`/tutoring/applications/${tutorId}`, { status });
      router.refresh();
    } catch {
      setError(TUTORS_COPY.reviewError);
    } finally {
      setPending(false);
    }
  };

  return { review, pending, error };
};
