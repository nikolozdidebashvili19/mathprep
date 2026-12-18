import { z } from 'zod';

import {
  GOOGLE_MEET_LINK_PATTERN,
  LESSON_HOUR_OPTIONS,
  PHONE_MAX_DIGITS,
  PHONE_MIN_DIGITS,
  PHONE_PATTERN,
  TUTOR_MAX_AGE,
  TUTOR_MAX_RATE_GEL,
  TUTOR_MIN_AGE,
  TUTOR_MIN_RATE_GEL,
  TUTORING_VALIDATION_COPY as MSG,
} from '@/shared/const/tutoring.const';

const digitCount = (value: string) => value.replace(/\D/g, '').length;

/** Tutor registration (math only: the subject is not part of the form). */
export const TutorApplicationSchema = z.object({
  fullName: z.string().trim().min(3, MSG.fullName).max(100, MSG.fullName),
  age: z.number(MSG.age).int(MSG.age).min(TUTOR_MIN_AGE, MSG.age).max(TUTOR_MAX_AGE, MSG.age),
  qualification: z.string().trim().min(3, MSG.qualification).max(300, MSG.qualification),
  experienceYears: z.number(MSG.experienceYears).int(MSG.experienceYears).min(0, MSG.experienceYears).max(70, MSG.experienceYears),
  experience: z.string().trim().min(20, MSG.experience).max(2000, MSG.experience),
  phone: z
    .string()
    .trim()
    .regex(PHONE_PATTERN, MSG.phone)
    .refine((value) => digitCount(value) >= PHONE_MIN_DIGITS && digitCount(value) <= PHONE_MAX_DIGITS, MSG.phone),
  hourlyRate: z.number(MSG.hourlyRate).int(MSG.hourlyRate).min(TUTOR_MIN_RATE_GEL, MSG.hourlyRate).max(TUTOR_MAX_RATE_GEL, MSG.hourlyRate),
  meetLink: z.string().trim().toLowerCase().regex(GOOGLE_MEET_LINK_PATTERN, MSG.meetLink),
});
export type TutorApplicationType = z.infer<typeof TutorApplicationSchema>;

const hours = z
  .number(MSG.hours)
  .int(MSG.hours)
  .refine((value) => LESSON_HOUR_OPTIONS.some((option) => option === value), MSG.hours);

/** API body: the lesson start as an ISO instant (the browser converts the student's local time). */
export const BookingSchema = z.object({
  tutorId: z.string().min(24).max(24),
  startsAt: z.iso.datetime({ message: MSG.startsAt }),
  hours,
});
export type BookingType = z.infer<typeof BookingSchema>;

/** The booking form: a `datetime-local` value (local time, no zone) + hours. */
export const BookingFormSchema = z.object({
  startsAtLocal: z.string().min(1, MSG.startsAt),
  hours,
});
export type BookingFormType = z.infer<typeof BookingFormSchema>;

/** Admin decision on an application. */
export const TutorReviewSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});
export type TutorReviewType = z.infer<typeof TutorReviewSchema>;
