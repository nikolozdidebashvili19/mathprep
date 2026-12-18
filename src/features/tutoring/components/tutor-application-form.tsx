'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Loader2, Sigma } from 'lucide-react';
import Link from 'next/link';
import { type HTMLInputTypeAttribute } from 'react';
import { useForm, type FieldPath } from 'react-hook-form';

import { useApplyTutor } from '@/features/tutoring/hooks/use-apply-tutor';
import { TutorApplicationSchema, TutorApplicationType } from '@/features/tutoring/validations/tutoring.validation';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';
import { Textarea } from '@/shared/components/ui/textarea';
import { TUTOR_APPLICATION_COPY as COPY, TUTOR_MAX_RATE_GEL, TUTOR_MIN_AGE, TUTOR_MIN_RATE_GEL } from '@/shared/const/tutoring.const';

type TutorApplicationFormProps = {
  /** The saved profile when the tutor edits it; null for a new application. */
  initial: TutorApplicationType | null;
  /** Where "back" goes: /teach for a tutor, the onboarding or /tutors otherwise. */
  backHref: string;
};

type TextFieldName = Exclude<FieldPath<TutorApplicationType>, 'age' | 'experienceYears' | 'hourlyRate' | 'experience'>;
type NumberFieldName = Extract<FieldPath<TutorApplicationType>, 'age' | 'experienceYears' | 'hourlyRate'>;

const EMPTY: Partial<TutorApplicationType> = {
  fullName: '',
  qualification: '',
  experience: '',
  phone: '',
  meetLink: '',
};

/** Tutor registration: full name, age, qualification, experience, phone, hourly rate and a Google Meet link. Math only. */
export const TutorApplicationForm = ({ initial, backHref }: TutorApplicationFormProps) => {
  const { apply, pending, error } = useApplyTutor();
  const form = useForm<TutorApplicationType>({
    resolver: zodResolver(TutorApplicationSchema),
    defaultValues: initial ?? EMPTY,
  });

  const textField = (name: TextFieldName, label: string, placeholder: string, hint?: string, type: HTMLInputTypeAttribute = 'text') => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input type={type} placeholder={placeholder} {...field} />
          </FormControl>
          {hint && <FormDescription>{hint}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );

  const numberField = (name: NumberFieldName, label: string, min: number, max?: number) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input
              type="number"
              inputMode="numeric"
              min={min}
              max={max}
              name={field.name}
              ref={field.ref}
              onBlur={field.onBlur}
              value={field.value ?? ''}
              onChange={(e) => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <Link href={backHref} className="mb-2 inline-flex w-fit items-center gap-1 text-sm font-extrabold text-sky hover:underline">
          <ArrowLeft className="size-4" />
          {COPY.back}
        </Link>
        <CardTitle className="text-2xl font-extrabold">{initial ? COPY.editTitle : COPY.title}</CardTitle>
        <CardDescription>{initial ? COPY.editNote : COPY.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(apply)} className="flex flex-col gap-5">
            <div className="flex items-center justify-between rounded-2xl border-2 border-sky bg-sky/10 px-4 py-3">
              <span className="text-sm font-extrabold text-muted-foreground">{COPY.subjectLabel}</span>
              <span className="flex items-center gap-2 font-extrabold text-sky">
                <Sigma className="size-5" strokeWidth={3} />
                {COPY.subjectValue}
              </span>
            </div>

            {textField('fullName', COPY.fullName, COPY.fullNamePlaceholder)}
            <div className="grid grid-cols-2 gap-4">
              {numberField('age', COPY.age, TUTOR_MIN_AGE)}
              {numberField('experienceYears', COPY.experienceYears, 0)}
            </div>
            {textField('qualification', COPY.qualification, COPY.qualificationPlaceholder)}
            <FormField
              control={form.control}
              name="experience"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{COPY.experience}</FormLabel>
                  <FormControl>
                    <Textarea placeholder={COPY.experiencePlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {textField('phone', COPY.phone, COPY.phonePlaceholder, COPY.phoneHint, 'tel')}
            {numberField('hourlyRate', COPY.hourlyRate, TUTOR_MIN_RATE_GEL, TUTOR_MAX_RATE_GEL)}
            {textField('meetLink', COPY.meetLink, COPY.meetLinkPlaceholder, COPY.meetLinkHint, 'url')}

            {error && <p className="text-sm font-bold text-destructive">{error}</p>}
            <Button type="submit" size="lg" className="w-full" disabled={pending}>
              {pending && <Loader2 className="size-5 animate-spin" />}
              {pending ? COPY.submitting : initial ? COPY.save : COPY.submit}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
