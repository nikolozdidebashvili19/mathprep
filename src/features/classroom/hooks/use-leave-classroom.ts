'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { LeaveClassroomResult } from '@/features/classroom/types/classroom.types';
import { http } from '@/shared/lib/http';

/**
 * Ends a sharing link: the student stops sharing, or the teacher removes the student. After it, goes to `redirectTo`
 * (the student detail page no longer exists) or reloads the current page.
 */
export const useLeaveClassroom = (memberId: string, redirectTo?: string) => {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const leave = async () => {
    setPending(true);
    setFailed(false);
    try {
      await http.delete<LeaveClassroomResult>(`/classroom/members/${memberId}`);
      if (redirectTo) router.push(redirectTo);
      else router.refresh();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return { leave, pending, failed };
};
