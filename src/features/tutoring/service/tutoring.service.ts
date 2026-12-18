import { userRepository } from '@/features/auth/repository/user.repository';
import { tutorBookingRepository } from '@/features/tutoring/repository/tutor-booking.repository';
import { tutorProfileRepository } from '@/features/tutoring/repository/tutor-profile.repository';
import { TutorBookingDocument } from '@/features/tutoring/schema/tutor-booking.schema';
import { TutorProfileDocument } from '@/features/tutoring/schema/tutor-profile.schema';
import {
  ApplyResult,
  BookingCheckoutResult,
  ReviewResult,
  StudentLessonRow,
  TeachPageData,
  TutorApplicationRow,
  TutorCard,
  TutorsPageData,
} from '@/features/tutoring/types/tutoring.types';
import { BookingType, TutorApplicationType, TutorReviewType } from '@/features/tutoring/validations/tutoring.validation';
import { TUTORS_ROUTE } from '@/shared/const/routes.const';
import {
  BOOKING_HOLD_MINUTES,
  BOOKING_MAX_AHEAD_DAYS,
  BOOKING_MIN_LEAD_HOURS,
  BOOKINGS_SHOWN_LIMIT,
  TUTORING_CURRENCY,
} from '@/shared/const/tutoring.const';
import { dodo } from '@/shared/lib/dodo';
import { ServiceResult } from '@/shared/types/common';

const HOUR_MS = 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

type Role = 'admin' | 'user';

const toCard = (p: TutorProfileDocument): TutorCard => ({
  id: p._id.toString(),
  fullName: p.fullName,
  age: p.age,
  qualification: p.qualification,
  experienceYears: p.experienceYears,
  experience: p.experience,
  hourlyRate: p.hourlyRate,
});

const toApplication = (p: TutorProfileDocument): TutorApplicationType => ({
  fullName: p.fullName,
  age: p.age,
  qualification: p.qualification,
  experienceYears: p.experienceYears,
  experience: p.experience,
  phone: p.phone,
  hourlyRate: p.hourlyRate,
  meetLink: p.meetLink,
});

/** "+995  555 12 34 56" → "+995 555 12 34 56". */
const normalizePhone = (phone: string) => phone.trim().replace(/\s+/g, ' ');

/**
 * Tutor registration (math only). Creates the profile, or updates it: any change goes back to `pending`, so an admin
 * sees every edit before students do. Marks the user as a tutor, so they skip the student onboarding.
 */
export async function applyAsTutorService(userId: string, input: TutorApplicationType): Promise<ServiceResult<ApplyResult>> {
  const user = await userRepository.findById(userId);
  if (!user) return { data: { error: 'NOT_FOUND' }, status: 404 };

  const id = await tutorProfileRepository.upsertForUser(userId, {
    ...input,
    phone: normalizePhone(input.phone),
    subject: 'math',
    status: 'pending',
  });
  if (!user.isTutor) await userRepository.updateById(userId, { isTutor: true });
  return { data: { id, status: 'pending' }, status: 200 };
}

/** /teach for a tutor; null when the user has not applied (the page sends them to the form). */
export async function getTeachPageService(userId: string): Promise<TeachPageData | null> {
  const profile = await tutorProfileRepository.findByUserId(userId);
  if (!profile) return null;

  const bookings = await tutorBookingRepository.findByTutorAndStatus(profile._id.toString(), 'paid', BOOKINGS_SHOWN_LIMIT);
  const students = await userRepository.findByIds([...new Set(bookings.map((b) => b.studentId.toString()))]);
  const nameOf = new Map(students.map((s) => [s._id.toString(), s.name]));

  return {
    status: profile.status,
    profile: toApplication(profile),
    lessons: bookings.map((b) => ({
      id: b._id.toString(),
      studentName: nameOf.get(b.studentId.toString()) ?? '—',
      startsAt: new Date(b.startsAt).toISOString(),
      hours: b.hours,
      amount: b.amount,
      currency: b.currency,
    })),
  };
}

/** The form's initial values on /teach/apply (null = a new application). */
export async function getOwnApplicationService(userId: string): Promise<TutorApplicationType | null> {
  const profile = await tutorProfileRepository.findByUserId(userId);
  return profile ? toApplication(profile) : null;
}

const toLessonRow = (b: TutorBookingDocument, tutor: TutorProfileDocument | undefined): StudentLessonRow => ({
  id: b._id.toString(),
  tutorName: tutor?.fullName ?? '—',
  startsAt: new Date(b.startsAt).toISOString(),
  hours: b.hours,
  amount: b.amount,
  currency: b.currency,
  status: b.status,
  // The Meet room is the tutor's own: only a paying student gets it.
  meetLink: b.status === 'paid' ? (tutor?.meetLink ?? null) : null,
});

/** /tutors: approved math tutors (cheapest first), the student's lessons, and the admin queue for admins. */
export async function getTutorsPageService(userId: string, role: Role, now = new Date()): Promise<TutorsPageData> {
  const [approved, bookings, own, pending] = await Promise.all([
    tutorProfileRepository.findByStatus('approved', 'math'),
    tutorBookingRepository.findByStudent(userId, BOOKINGS_SHOWN_LIMIT),
    tutorProfileRepository.findByUserId(userId),
    role === 'admin' ? tutorProfileRepository.findByStatus('pending', 'math') : Promise.resolve(null),
  ]);

  // An unpaid checkout counts as a lesson only while it holds its slot; abandoned ones disappear.
  const holdSince = now.getTime() - BOOKING_HOLD_MINUTES * MINUTE_MS;
  const lessons = bookings.filter((b) => b.status === 'paid' || new Date(b.createdAt).getTime() >= holdSince);
  const tutorIds = [...new Set(lessons.map((b) => b.tutorId.toString()))];
  const bookedTutors = tutorIds.length > 0 ? await tutorProfileRepository.findByIds(tutorIds) : [];
  const tutorById = new Map(bookedTutors.map((t) => [t._id.toString(), t]));

  return {
    tutors: [...approved].sort((a, b) => a.hourlyRate - b.hourlyRate).map(toCard),
    lessons: lessons.map((b) => toLessonRow(b, tutorById.get(b.tutorId.toString()))),
    ownTutorId: own ? own._id.toString() : null,
    pendingApplications: pending
      ? pending.map(
        (p): TutorApplicationRow => ({ ...toCard(p), phone: p.phone, meetLink: p.meetLink, status: p.status })
      )
      : null,
  };
}

/**
 * Books a lesson and opens a one-time Dodo checkout for hours × the tutor's rate. The slot is held for
 * BOOKING_HOLD_MINUTES while the student pays; the payment.succeeded webhook marks it paid (markBookingPaidService).
 */
export async function createBookingService(
  userId: string,
  input: BookingType,
  appUrl: string,
  now = new Date()
): Promise<ServiceResult<BookingCheckoutResult>> {
  const [user, tutor] = await Promise.all([userRepository.findById(userId), tutorProfileRepository.findById(input.tutorId)]);
  if (!user) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (!tutor || tutor.status !== 'approved') return { data: { error: 'TUTOR_NOT_FOUND' }, status: 404 };
  if (tutor.userId.toString() === userId) return { data: { error: 'OWN_PROFILE' }, status: 400 };

  const startsAt = new Date(input.startsAt);
  if (startsAt.getTime() < now.getTime() + BOOKING_MIN_LEAD_HOURS * HOUR_MS) return { data: { error: 'TOO_SOON' }, status: 400 };
  if (startsAt.getTime() > now.getTime() + BOOKING_MAX_AHEAD_DAYS * DAY_MS) return { data: { error: 'TOO_FAR' }, status: 400 };
  const endsAt = new Date(startsAt.getTime() + input.hours * HOUR_MS);

  const holdSince = new Date(now.getTime() - BOOKING_HOLD_MINUTES * MINUTE_MS);
  if ((await tutorBookingRepository.countOverlapping(input.tutorId, startsAt, endsAt, holdSince)) > 0) {
    return { data: { error: 'SLOT_TAKEN' }, status: 409 };
  }

  const amount = tutor.hourlyRate * input.hours * 100;
  const bookingId = await tutorBookingRepository.create({
    tutorId: input.tutorId,
    studentId: userId,
    startsAt,
    endsAt,
    hours: input.hours,
    hourlyRate: tutor.hourlyRate,
    amount,
    currency: TUTORING_CURRENCY,
  });

  try {
    const { url } = await dodo.createTutoringCheckout({
      userId,
      bookingId,
      customer: { email: user.email, name: user.name },
      amount,
      returnUrl: `${appUrl}${TUTORS_ROUTE}?booking=done`,
    });
    return { data: { url }, status: 200 };
  } catch (error) {
    console.error('[tutoring] checkout failed', error);
    // Frees the slot at once instead of holding it for nothing.
    await tutorBookingRepository.setStatus(bookingId, 'cancelled');
    return { data: { error: 'CHECKOUT_FAILED' }, status: 502 };
  }
}

/**
 * Called by the Dodo webhook for payment.succeeded with `metadata.bookingId`. Idempotent. A booking cancelled because
 * the checkout errored is still marked paid if money arrived for it: the student paid, so the lesson stands.
 */
export async function markBookingPaidService(bookingId: string, payment: { paymentId: string; paidAt: Date }): Promise<boolean> {
  const booking = await tutorBookingRepository.findById(bookingId);
  if (!booking) {
    console.error('[tutoring] payment for an unknown booking', bookingId, payment.paymentId);
    return false;
  }
  if (booking.status === 'paid') return true;
  return tutorBookingRepository.markPaid(bookingId, payment.paymentId, payment.paidAt);
}

/** Admin: approve or reject an application. */
export async function reviewTutorService(role: Role, tutorId: string, input: TutorReviewType): Promise<ServiceResult<ReviewResult>> {
  if (role !== 'admin') return { data: { error: 'FORBIDDEN' }, status: 403 };
  const updated = await tutorProfileRepository.setStatus(tutorId, input.status);
  if (!updated) return { data: { error: 'NOT_FOUND' }, status: 404 };
  return { data: { id: tutorId, status: input.status }, status: 200 };
}
