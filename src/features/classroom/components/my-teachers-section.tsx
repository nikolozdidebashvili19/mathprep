'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Share2 } from 'lucide-react';
import { useForm } from 'react-hook-form';

import { LeaveClassroomButton } from '@/features/classroom/components/leave-classroom-button';
import { useJoinClassroom } from '@/features/classroom/hooks/use-join-classroom';
import { MyTeacherRow } from '@/features/classroom/types/classroom.types';
import { JoinClassroomSchema, JoinClassroomType } from '@/features/classroom/validations/classroom.validation';
import { Button } from '@/shared/components/ui/button';
import { ExpandableSection } from '@/shared/components/ui/expandable-section';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';
import { CLASSROOM_COPY, JOIN_CODE_LENGTH, MY_TEACHERS_COPY as COPY } from '@/shared/const/classroom.const';

/** /progress fold-out: share progress with a teacher by code, and the teachers already shared with (stop any time). */
export const MyTeachersSection = ({ teachers }: { teachers: MyTeacherRow[] }) => {
  const { join, pending, error } = useJoinClassroom();
  const form = useForm<JoinClassroomType>({
    resolver: zodResolver(JoinClassroomSchema),
    defaultValues: { code: '' },
  });

  const submit = async (data: JoinClassroomType) => {
    if (await join(data)) form.reset();
  };

  return (
    <ExpandableSection title={COPY.title} count={teachers.length} className="animate-rise-4">
      <div className="flex flex-col gap-4">
        <p className="text-sm font-semibold text-muted-foreground">{COPY.intro}</p>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-2 sm:flex-row sm:items-start">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel className="sr-only">{COPY.codeLabel}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={COPY.codePlaceholder}
                      autoComplete="off"
                      autoCapitalize="characters"
                      maxLength={JOIN_CODE_LENGTH + 2}
                      className="font-mono uppercase tracking-widest"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" variant="sky" size="lg" disabled={pending}>
              {pending ? <Loader2 className="size-5 animate-spin" /> : <Share2 className="size-5" />}
              {pending ? COPY.joining : COPY.join}
            </Button>
          </form>
        </Form>
        {error && <p className="text-sm font-bold text-destructive">{error}</p>}

        {teachers.length === 0 ? (
          <p className="text-sm font-semibold text-muted-foreground">{COPY.empty}</p>
        ) : (
          <ul className="flex flex-col divide-y-2">
            {teachers.map((teacher) => (
              <li key={teacher.memberId} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-extrabold">{teacher.teacherName}</p>
                  <p className="text-sm font-semibold text-muted-foreground">
                    {teacher.className}
                    {teacher.school && ` · ${teacher.school}`}
                  </p>
                </div>
                <LeaveClassroomButton
                  memberId={teacher.memberId}
                  label={COPY.stop}
                  confirmText={COPY.stopConfirm}
                  errorText={CLASSROOM_COPY.removeError}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </ExpandableSection>
  );
};
