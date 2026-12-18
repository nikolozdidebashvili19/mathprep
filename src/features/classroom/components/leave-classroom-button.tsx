'use client';
import { Loader2, UserMinus } from 'lucide-react';

import { useLeaveClassroom } from '@/features/classroom/hooks/use-leave-classroom';
import { Button } from '@/shared/components/ui/button';

type LeaveClassroomButtonProps = {
  memberId: string;
  label: string;
  confirmText: string;
  errorText: string;
  /** Where to go afterwards; omitted = reload the page. */
  redirectTo?: string;
};

/** "Stop sharing" (student) or "remove from class" (teacher), after a confirm. */
export const LeaveClassroomButton = ({ memberId, label, confirmText, errorText, redirectTo }: LeaveClassroomButtonProps) => {
  const { leave, pending, failed } = useLeaveClassroom(memberId, redirectTo);

  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="text-destructive hover:text-destructive"
        disabled={pending}
        onClick={() => {
          if (window.confirm(confirmText)) void leave();
        }}
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <UserMinus className="size-4" />}
        {label}
      </Button>
      {failed && <p className="text-xs font-bold text-destructive">{errorText}</p>}
    </div>
  );
};
