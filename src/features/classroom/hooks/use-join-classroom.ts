'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { JoinClassroomResult } from '@/features/classroom/types/classroom.types';
import { JoinClassroomType } from '@/features/classroom/validations/classroom.validation';
import { MY_TEACHERS_COPY } from '@/shared/const/classroom.const';
import { http } from '@/shared/lib/http';

type JoinErrorCode = keyof typeof MY_TEACHERS_COPY.errors;

const isJoinErrorCode = (code: string): code is JoinErrorCode => code in MY_TEACHERS_COPY.errors;

/** Student: shares progress with a teacher by code, then reloads the list. Resolves true on success. */
export const useJoinClassroom = () => {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const join = async (data: JoinClassroomType): Promise<boolean> => {
    setPending(true);
    setError(null);
    try {
      await http.post<JoinClassroomResult>('/classroom/join', data);
      router.refresh();
      return true;
    } catch (e) {
      const code = (e as Error).message;
      setError(isJoinErrorCode(code) ? MY_TEACHERS_COPY.errors[code] : MY_TEACHERS_COPY.errors.default);
      return false;
    } finally {
      setPending(false);
    }
  };

  return { join, pending, error };
};
