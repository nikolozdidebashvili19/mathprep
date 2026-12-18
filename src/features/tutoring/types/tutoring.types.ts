import { TutorApplicationType } from '@/features/tutoring/validations/tutoring.validation';
import { BookingStatus, TutorStatus } from '@/shared/const/tutoring.const';

/** What a student sees about a tutor: no phone, no Meet link. */
export type TutorCard = {
  id: string;
  fullName: string;
  age: number;
  qualification: string;
  experienceYears: number;
  experience: string;
  hourlyRate: number;
};

/** A lesson in the student's list. `meetLink` only once paid. */
export type StudentLessonRow = {
  id: string;
  tutorName: string;
  startsAt: string;
  hours: number;
  amount: number;
  currency: string;
  status: BookingStatus;
  meetLink: string | null;
};

/** A paid lesson in the tutor's list. */
export type TutorLessonRow = {
  id: string;
  studentName: string;
  startsAt: string;
  hours: number;
  amount: number;
  currency: string;
};

/** An application in the admin queue: everything, phone and Meet link included. */
export type TutorApplicationRow = TutorCard & {
  phone: string;
  meetLink: string;
  status: TutorStatus;
};

/** /tutors: approved tutors, the student's lessons, and (admins only) the applications waiting for review. */
export type TutorsPageData = {
  tutors: TutorCard[];
  lessons: StudentLessonRow[];
  /** The viewer's own profile id, so their own card has no "book" button. */
  ownTutorId: string | null;
  pendingApplications: TutorApplicationRow[] | null;
};

/** /teach: the tutor's own profile, its review status and their paid lessons. */
export type TeachPageData = {
  status: TutorStatus;
  profile: TutorApplicationType;
  lessons: TutorLessonRow[];
};

export type ApplyResult = { id: string; status: TutorStatus };
export type BookingCheckoutResult = { url: string };
export type ReviewResult = { id: string; status: TutorStatus };
