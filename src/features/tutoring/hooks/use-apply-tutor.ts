'use client';
import { useState } from 'react';

import { ApplyResult } from '@/features/tutoring/types/tutoring.types';
import { TutorApplicationType } from '@/features/tutoring/validations/tutoring.validation';
import { TEACH_ROUTE } from '@/shared/const/routes.const';
import { TUTOR_APPLICATION_COPY } from '@/shared/const/tutoring.const';
import { http } from '@/shared/lib/http';

/** Sends the tutor application, then opens /teach with a full navigation so the session picks up "is a tutor". */
export const useApplyTutor = () => {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apply = async (data: TutorApplicationType) => {
    setPending(true);
    setError(null);
    try {
      await http.post<ApplyResult>('/tutoring/apply', data);
      window.location.href = TEACH_ROUTE;
    } catch {
      setError(TUTOR_APPLICATION_COPY.error);
      setPending(false);
    }
  };

  return { apply, pending, error };
};
