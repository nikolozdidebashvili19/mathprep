import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/auth/repository/user.repository', () => ({
  userRepository: { findById: vi.fn(), findByIds: vi.fn(), updateById: vi.fn() },
}));
vi.mock('@/features/tutoring/repository/tutor-profile.repository', () => ({
  tutorProfileRepository: {
    findById: vi.fn(),
    findByUserId: vi.fn(),
    findByIds: vi.fn(),
    findByStatus: vi.fn(),
    upsertForUser: vi.fn(),
    setStatus: vi.fn(),
  },
}));
vi.mock('@/features/tutoring/repository/tutor-booking.repository', () => ({
  tutorBookingRepository: {
    create: vi.fn(),
    findById: vi.fn(),
    countOverlapping: vi.fn(),
    findByStudent: vi.fn(),
    findByTutorAndStatus: vi.fn(),
    markPaid: vi.fn(),
    setStatus: vi.fn(),
  },
}));
vi.mock('@/shared/lib/dodo', () => ({ dodo: { createTutoringCheckout: vi.fn() } }));

import { userRepository } from '@/features/auth/repository/user.repository';
import { UserDocument } from '@/features/auth/schema/user.schema';
import { tutorBookingRepository } from '@/features/tutoring/repository/tutor-booking.repository';
import { tutorProfileRepository } from '@/features/tutoring/repository/tutor-profile.repository';
import { TutorBookingDocument } from '@/features/tutoring/schema/tutor-booking.schema';
import { TutorProfileDocument } from '@/features/tutoring/schema/tutor-profile.schema';
import {
  applyAsTutorService,
  createBookingService,
  getTutorsPageService,
  markBookingPaidService,
  reviewTutorService,
} from '@/features/tutoring/service/tutoring.service';
import { TutorApplicationSchema } from '@/features/tutoring/validations/tutoring.validation';
import { dodo } from '@/shared/lib/dodo';

const STUDENT = '64b000000000000000000001';
const TUTOR_USER = '64b000000000000000000002';
const TUTOR = '64b0000000000000000000aa';
const BOOKING = '64b0000000000000000000bb';
const NOW = new Date('2026-12-18T10:00:00Z');

const profiles = vi.mocked(tutorProfileRepository);
const bookings = vi.mocked(tutorBookingRepository);
const users = vi.mocked(userRepository);

const APPLICATION = {
  fullName: 'ნინო ბერიძე',
  age: 29,
  qualification: 'თსუ, მათემატიკის მაგისტრი',
  experienceYears: 6,
  experience: 'ექვსი წელია ვამზადებ მოსწავლეებს ეროვნული გამოცდებისთვის.',
  phone: '+995  555 12 34 56',
  hourlyRate: 40,
  meetLink: 'https://meet.google.com/abc-defg-hij',
};

const tutor = (over: Partial<TutorProfileDocument> = {}): TutorProfileDocument =>
  ({
    _id: new Types.ObjectId(TUTOR),
    userId: new Types.ObjectId(TUTOR_USER),
    subject: 'math',
    ...APPLICATION,
    phone: '+995 555 12 34 56',
    status: 'approved',
    ...over,
  }) as TutorProfileDocument;

const booking = (over: Partial<TutorBookingDocument> = {}): TutorBookingDocument =>
  ({
    _id: new Types.ObjectId(BOOKING),
    tutorId: new Types.ObjectId(TUTOR),
    studentId: new Types.ObjectId(STUDENT),
    startsAt: new Date('2026-12-20T14:00:00Z'),
    endsAt: new Date('2026-12-20T15:00:00Z'),
    hours: 1,
    hourlyRate: 40,
    amount: 4000,
    currency: 'GEL',
    status: 'paid',
    createdAt: new Date('2026-12-18T09:00:00Z'),
    ...over,
  }) as TutorBookingDocument;

const student = { _id: new Types.ObjectId(STUDENT), email: 'student@example.ge', name: 'გიორგი' } as UserDocument;

beforeEach(() => {
  vi.clearAllMocks();
  users.findById.mockResolvedValue(student);
  profiles.findById.mockResolvedValue(tutor());
  profiles.findByUserId.mockResolvedValue(null);
  profiles.findByIds.mockResolvedValue([tutor()]);
  profiles.findByStatus.mockResolvedValue([]);
  bookings.countOverlapping.mockResolvedValue(0);
  bookings.create.mockResolvedValue(BOOKING);
  bookings.findByStudent.mockResolvedValue([]);
  vi.mocked(dodo.createTutoringCheckout).mockResolvedValue({ sessionId: 'cks', url: 'https://pay/cks' });
});

describe('TutorApplicationSchema', () => {
  it('accepts a complete math tutor application', () => {
    expect(TutorApplicationSchema.safeParse(APPLICATION).success).toBe(true);
  });

  it('rejects minors, bad phones, non-Meet links and rates out of range', () => {
    expect(TutorApplicationSchema.safeParse({ ...APPLICATION, age: 17 }).success).toBe(false);
    expect(TutorApplicationSchema.safeParse({ ...APPLICATION, phone: '12-34' }).success).toBe(false);
    expect(TutorApplicationSchema.safeParse({ ...APPLICATION, meetLink: 'https://zoom.us/j/123' }).success).toBe(false);
    expect(TutorApplicationSchema.safeParse({ ...APPLICATION, hourlyRate: 5 }).success).toBe(false);
  });
});

describe('applyAsTutorService', () => {
  it('stores a pending math profile with a tidy phone and marks the user as a tutor', async () => {
    profiles.upsertForUser.mockResolvedValue(TUTOR);
    users.findById.mockResolvedValue({ ...student, isTutor: false } as UserDocument);

    const result = await applyAsTutorService(TUTOR_USER, APPLICATION);

    expect(result).toEqual({ data: { id: TUTOR, status: 'pending' }, status: 200 });
    expect(profiles.upsertForUser).toHaveBeenCalledWith(TUTOR_USER, {
      ...APPLICATION,
      phone: '+995 555 12 34 56',
      subject: 'math',
      status: 'pending',
    });
    expect(users.updateById).toHaveBeenCalledWith(TUTOR_USER, { isTutor: true });
  });
});

describe('createBookingService', () => {
  const input = { tutorId: TUTOR, startsAt: '2026-12-20T14:00:00.000Z', hours: 2 };

  it('holds the slot and opens a Dodo checkout for hours × rate', async () => {
    const result = await createBookingService(STUDENT, input, 'http://app', NOW);

    expect(result).toEqual({ data: { url: 'https://pay/cks' }, status: 200 });
    expect(bookings.create).toHaveBeenCalledWith(
      expect.objectContaining({ tutorId: TUTOR, studentId: STUDENT, hours: 2, hourlyRate: 40, amount: 8000, currency: 'GEL' })
    );
    expect(bookings.create.mock.calls[0][0].endsAt).toEqual(new Date('2026-12-20T16:00:00Z'));
    expect(dodo.createTutoringCheckout).toHaveBeenCalledWith({
      userId: STUDENT,
      bookingId: BOOKING,
      customer: { email: 'student@example.ge', name: 'გიორგი' },
      amount: 8000,
      returnUrl: 'http://app/tutors?booking=done',
    });
    // Unpaid bookings only hold the slot for 30 minutes.
    expect(bookings.countOverlapping.mock.calls[0][3]).toEqual(new Date('2026-12-18T09:30:00Z'));
  });

  it('refuses unapproved tutors, the tutor themself, too-soon / too-far times and taken slots', async () => {
    profiles.findById.mockResolvedValueOnce(tutor({ status: 'pending' }));
    expect((await createBookingService(STUDENT, input, 'a', NOW)).data).toEqual({ error: 'TUTOR_NOT_FOUND' });
    expect((await createBookingService(TUTOR_USER, input, 'a', NOW)).data).toEqual({ error: 'OWN_PROFILE' });
    expect((await createBookingService(STUDENT, { ...input, startsAt: '2026-12-18T11:00:00.000Z' }, 'a', NOW)).data).toEqual({ error: 'TOO_SOON' });
    expect((await createBookingService(STUDENT, { ...input, startsAt: '2027-03-01T10:00:00.000Z' }, 'a', NOW)).data).toEqual({ error: 'TOO_FAR' });
    bookings.countOverlapping.mockResolvedValueOnce(1);
    expect(await createBookingService(STUDENT, input, 'a', NOW)).toEqual({ data: { error: 'SLOT_TAKEN' }, status: 409 });
    expect(bookings.create).not.toHaveBeenCalled();
  });

  it('a Dodo error frees the slot and becomes a 502', async () => {
    vi.mocked(dodo.createTutoringCheckout).mockRejectedValue(new Error('down'));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(await createBookingService(STUDENT, input, 'a', NOW)).toEqual({ data: { error: 'CHECKOUT_FAILED' }, status: 502 });
    expect(bookings.setStatus).toHaveBeenCalledWith(BOOKING, 'cancelled');
  });
});

describe('markBookingPaidService', () => {
  it('marks a pending booking paid once; a repeat delivery changes nothing', async () => {
    bookings.findById.mockResolvedValueOnce(booking({ status: 'pending_payment' }));
    bookings.markPaid.mockResolvedValue(true);
    const paidAt = new Date('2026-12-18T09:05:00Z');
    expect(await markBookingPaidService(BOOKING, { paymentId: 'pay_1', paidAt })).toBe(true);
    expect(bookings.markPaid).toHaveBeenCalledWith(BOOKING, 'pay_1', paidAt);

    bookings.findById.mockResolvedValueOnce(booking({ status: 'paid' }));
    expect(await markBookingPaidService(BOOKING, { paymentId: 'pay_1', paidAt })).toBe(true);
    expect(bookings.markPaid).toHaveBeenCalledTimes(1);
  });
});

describe('getTutorsPageService', () => {
  it('lists approved tutors without private fields and shows the Meet link only for paid lessons', async () => {
    profiles.findByStatus.mockResolvedValue([tutor()]);
    bookings.findByStudent.mockResolvedValue([
      booking(),
      booking({ _id: new Types.ObjectId(), status: 'pending_payment', createdAt: new Date('2026-12-18T09:50:00Z') }),
      // An abandoned checkout (older than the 30-minute hold) is not shown.
      booking({ _id: new Types.ObjectId(), status: 'pending_payment', createdAt: new Date('2026-12-18T08:00:00Z') }),
    ]);

    const data = await getTutorsPageService(STUDENT, 'user', NOW);

    expect(data.tutors).toHaveLength(1);
    expect(data.tutors[0]).not.toHaveProperty('phone');
    expect(data.tutors[0]).not.toHaveProperty('meetLink');
    expect(data.lessons.map((l) => [l.status, l.meetLink])).toEqual([
      ['paid', 'https://meet.google.com/abc-defg-hij'],
      ['pending_payment', null],
    ]);
    expect(data.pendingApplications).toBeNull();
  });

  it('admins also get the pending applications', async () => {
    profiles.findByStatus.mockImplementation(async (status) => (status === 'pending' ? [tutor({ status: 'pending' })] : []));
    const data = await getTutorsPageService(STUDENT, 'admin', NOW);
    expect(data.pendingApplications?.[0]).toMatchObject({ phone: '+995 555 12 34 56', status: 'pending' });
  });
});

describe('reviewTutorService', () => {
  it('only admins can approve or reject', async () => {
    expect((await reviewTutorService('user', TUTOR, { status: 'approved' })).status).toBe(403);
    profiles.setStatus.mockResolvedValue(true);
    expect(await reviewTutorService('admin', TUTOR, { status: 'approved' })).toEqual({ data: { id: TUTOR, status: 'approved' }, status: 200 });
    profiles.setStatus.mockResolvedValue(false);
    expect((await reviewTutorService('admin', TUTOR, { status: 'rejected' })).status).toBe(404);
  });
});
