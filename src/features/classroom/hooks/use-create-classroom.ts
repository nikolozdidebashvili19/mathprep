'use client';
import { useState } from 'react';

import { CreateClassroomResult } from '@/features/classroom/types/classroom.types';
import { CreateClassroomType } from '@/features/classroom/validations/classroom.validation';
import { CLASSROOM_SETUP_COPY } from '@/shared/const/classroom.const';
import { CLASSROOM_ROUTE } from '@/shared/const/routes.const';
import { http } from '@/shared/lib/http';

/** Creates the teacher's class, then opens /classroom with a full navigation so the session picks up "is a teacher". */
export const useCreateClassroom = () => {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (data: CreateClassroomType) => {
    setPending(true);
    setError(null);
    try {
      await http.post<CreateClassroomResult>('/classroom', data);
      window.location.href = CLASSROOM_ROUTE;
    } catch (e) {
      // A class that already exists is not a failure: just open it.
      if ((e as Error).message === 'ALREADY_EXISTS') {
        window.location.href = CLASSROOM_ROUTE;
        return;
      }
      setError(CLASSROOM_SETUP_COPY.error);
      setPending(false);
    }
  };

  return { create, pending, error };
};
