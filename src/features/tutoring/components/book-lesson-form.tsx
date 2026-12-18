'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreditCard, Loader2 } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';

import { useBookLesson } from '@/features/tutoring/hooks/use-book-lesson';
import { BookingFormSchema, BookingFormType } from '@/features/tutoring/validations/tutoring.validation';
import { Button } from '@/shared/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';
import { BOOKING_MIN_LEAD_HOURS, LESSON_HOUR_OPTIONS, TUTORING_CURRENCY, TUTORS_COPY } from '@/shared/const/tutoring.const';
import { cn } from '@/shared/lib/utils';
import { formatMoney } from '@/shared/utils/format';

type BookLessonFormProps = {
  tutorId: string;
  hourlyRate: number;
  onCancel: () => void;
};

const HOUR_MS = 60 * 60 * 1000;

/** The earliest bookable start as a `datetime-local` value (local time, minutes precision). */
const earliestLocal = () => {
  const d = new Date(Date.now() + BOOKING_MIN_LEAD_HOURS * HOUR_MS);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** Day + time + 1–3 hours, the total, and "pay" (Dodo checkout). Mounted only after "book" is pressed, so it runs client-side. */
export const BookLessonForm = ({ tutorId, hourlyRate, onCancel }: BookLessonFormProps) => {
  const { book, pending, error } = useBookLesson(tutorId);
  const form = useForm<BookingFormType>({
    resolver: zodResolver(BookingFormSchema),
    defaultValues: { startsAtLocal: '', hours: 1 },
  });
  const hours = useWatch({ control: form.control, name: 'hours' });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(book)} className="flex flex-col gap-4 rounded-2xl border-2 border-sky bg-sky/5 p-4">
        <p className="font-extrabold">{TUTORS_COPY.bookTitle}</p>
        <FormField
          control={form.control}
          name="startsAtLocal"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{TUTORS_COPY.startsAt}</FormLabel>
              <FormControl>
                <Input type="datetime-local" min={earliestLocal()} step={1800} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="hours"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{TUTORS_COPY.hours}</FormLabel>
              <div role="radiogroup" aria-label={TUTORS_COPY.hours} className="grid grid-cols-3 gap-2">
                {LESSON_HOUR_OPTIONS.map((option) => {
                  const selected = field.value === option;
                  return (
                    <Button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      variant="outline"
                      onClick={() => field.onChange(option)}
                      className={cn(selected && 'border-sky bg-sky/10 text-sky shadow-edge-sky hover:bg-sky/15')}
                    >
                      {TUTORS_COPY.hourOption(option)}
                    </Button>
                  );
                })}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <p className="flex items-center justify-between text-sm font-bold">
          <span className="text-muted-foreground">{TUTORS_COPY.total}</span>
          <span className="text-lg font-extrabold">{formatMoney(hourlyRate * (hours ?? 1) * 100, TUTORING_CURRENCY)}</span>
        </p>
        {error && <p className="text-sm font-bold text-destructive">{error}</p>}
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
            {TUTORS_COPY.cancel}
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="size-5 animate-spin" /> : <CreditCard className="size-5" />}
            {pending ? TUTORS_COPY.paying : TUTORS_COPY.pay}
          </Button>
        </div>
      </form>
    </Form>
  );
};
