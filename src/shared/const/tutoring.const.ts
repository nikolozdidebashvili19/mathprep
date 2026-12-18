/**
 * Paid 1:1 math lessons with human tutors (T-031). Lessons happen on Google Meet: each tutor gives their own Meet
 * link when they apply, and a student sees it only after paying for a lesson. Payment is a one-time Dodo checkout
 * (src/shared/lib/dodo.ts → createTutoringCheckout); the platform pays tutors out itself.
 */

/** Tutors teach math only for now. Stored on every profile so more subjects can be added later. */
export const TUTOR_SUBJECTS = ['math'] as const;
export type TutorSubject = (typeof TUTOR_SUBJECTS)[number];

/** pending = waiting for an admin; only approved tutors are listed and bookable. Any edit sends a profile back to pending. */
export const TUTOR_STATUSES = ['pending', 'approved', 'rejected'] as const;
export type TutorStatus = (typeof TUTOR_STATUSES)[number];

/** pending_payment = checkout started; paid = Dodo confirmed by webhook; cancelled = the checkout could not start. */
export const BOOKING_STATUSES = ['pending_payment', 'paid', 'cancelled'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** Students are minors (11th/12th grade), so tutors must be adults. */
export const TUTOR_MIN_AGE = 18;
export const TUTOR_MAX_AGE = 90;
export const TUTOR_MIN_RATE_GEL = 10;
export const TUTOR_MAX_RATE_GEL = 300;
export const TUTORING_CURRENCY = 'GEL';

export const LESSON_HOUR_OPTIONS = [1, 2, 3] as const;
/** A lesson must be booked at least this far ahead, so the tutor can see it in time. */
export const BOOKING_MIN_LEAD_HOURS = 2;
export const BOOKING_MAX_AHEAD_DAYS = 60;
/** An unpaid booking holds its time slot this long (the time to finish the Dodo checkout). */
export const BOOKING_HOLD_MINUTES = 30;
export const BOOKINGS_SHOWN_LIMIT = 20;

/** https://meet.google.com/abc-defg-hij — the standard Meet code; the tutor's own permanent meeting room. */
export const GOOGLE_MEET_LINK_PATTERN = /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/;
/** Digits, spaces and an optional leading "+", e.g. +995 555 12 34 56. Digits are counted separately. */
export const PHONE_PATTERN = /^\+?[0-9 ]+$/;
export const PHONE_MIN_DIGITS = 9;
export const PHONE_MAX_DIGITS = 15;

export const TUTOR_STATUS_LABELS: Record<TutorStatus, string> = {
  pending: 'განიხილება',
  approved: 'დადასტურებული',
  rejected: 'უარყოფილი',
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending_payment: 'გადახდას ელოდება',
  paid: 'გადახდილია',
  cancelled: 'გაუქმებული',
};

export const TUTOR_APPLICATION_COPY = {
  title: 'გახდი მათემატიკის რეპეტიტორი',
  description: 'შეავსე ანკეტა. განაცხადს გადავამოწმებთ და დადასტურების შემდეგ მოსწავლეები შეძლებენ შენთან გაკვეთილის დაჯავშნას.',
  editTitle: 'რეპეტიტორის ანკეტა',
  editNote: 'ცვლილების შენახვის შემდეგ ანკეტა ხელახლა განიხილება და მანამდე სიაში არ გამოჩნდება.',
  subjectLabel: 'საგანი',
  subjectValue: 'მათემატიკა',
  fullName: 'სახელი და გვარი',
  fullNamePlaceholder: 'ნინო ბერიძე',
  age: 'ასაკი',
  qualification: 'კვალიფიკაცია',
  qualificationPlaceholder: 'მაგ. თსუ, მათემატიკის მაგისტრი; სერტიფიცირებული მასწავლებელი',
  experienceYears: 'სწავლების გამოცდილება (წელი)',
  experience: 'გამოცდილება',
  experiencePlaceholder: 'სად და ვის ასწავლიდი, რამდენი მოსწავლე მოამზადე ეროვნულებისთვის, რა შედეგებით.',
  phone: 'ტელეფონის ნომერი',
  phonePlaceholder: '+995 555 12 34 56',
  phoneHint: 'ნომერს მხოლოდ ადმინისტრაცია ხედავს, მოსწავლეები — არა.',
  hourlyRate: 'ფასი საათში (₾)',
  meetLink: 'შენი Google Meet ბმული',
  meetLinkPlaceholder: 'https://meet.google.com/abc-defg-hij',
  meetLinkHint: 'გაკვეთილები Google Meet-ში ტარდება. ბმულს მოსწავლე მხოლოდ გადახდის შემდეგ ნახავს.',
  submit: 'განაცხადის გაგზავნა',
  save: 'ცვლილებების შენახვა',
  submitting: 'იგზავნება...',
  error: 'განაცხადი ვერ გაიგზავნა. სცადე თავიდან.',
  back: 'უკან',
} as const;

/** Zod messages for the application and booking forms (shown under each field). */
export const TUTORING_VALIDATION_COPY = {
  fullName: 'შეიყვანე სახელი და გვარი',
  age: `რეპეტიტორი უნდა იყოს მინიმუმ ${TUTOR_MIN_AGE} წლის`,
  qualification: 'მიუთითე კვალიფიკაცია (მინიმუმ 3 სიმბოლო)',
  experienceYears: 'შეიყვანე წლების რაოდენობა',
  experience: 'მოგვიყევი გამოცდილებაზე (მინიმუმ 20 სიმბოლო)',
  phone: 'შეიყვანე სწორი ტელეფონის ნომერი',
  hourlyRate: `ფასი უნდა იყოს ${TUTOR_MIN_RATE_GEL}-დან ${TUTOR_MAX_RATE_GEL} ₾-მდე`,
  meetLink: 'ბმული ასე უნდა გამოიყურებოდეს: https://meet.google.com/abc-defg-hij',
  startsAt: 'აირჩიე გაკვეთილის დღე და დრო',
  hours: 'აირჩიე ხანგრძლივობა',
} as const;

export const TUTORS_COPY = {
  pageTitle: 'რეპეტიტორები',
  bannerLabel: 'ინდივიდუალური გაკვეთილი',
  bannerTitle: 'ისწავლე მათემატიკა რეპეტიტორთან',
  bannerBody: 'აირჩიე რეპეტიტორი, დაჯავშნე დრო და გადაიხადე საათობრივად. გაკვეთილი Google Meet-ში ჩატარდება.',
  listTitle: 'მათემატიკის რეპეტიტორები',
  empty: 'ჯერ დადასტურებული რეპეტიტორი არ გვყავს. მალე დაემატებიან.',
  perHour: '₾ / სთ',
  yearsExperience: 'წლიანი გამოცდილება',
  ageSuffix: 'წლის',
  about: 'გამოცდილება',
  book: 'დაჯავშნა',
  bookTitle: 'გაკვეთილის დაჯავშნა',
  startsAt: 'დღე და დრო',
  hours: 'ხანგრძლივობა',
  hourOption: (hours: number) => `${hours} სთ`,
  total: 'სულ გადასახდელი:',
  pay: 'გადახდა',
  paying: 'გადახდის გვერდი იხსნება...',
  cancel: 'გაუქმება',
  myLessonsTitle: 'ჩემი გაკვეთილები',
  myLessonsEmpty: 'ჯერ არცერთი გაკვეთილი არ დაგიჯავშნია.',
  joinMeet: 'Google Meet-ში შესვლა',
  awaitingPayment: 'ბმული გადახდის შემდეგ გამოჩნდება',
  bookingReturned: 'მადლობა! გადახდას ვამოწმებთ: გაკვეთილი და Meet-ის ბმული რამდენიმე წამში გამოჩნდება „ჩემ გაკვეთილებში". თუ არ გამოჩნდა, განაახლე გვერდი.',
  becomeTutor: 'მათემატიკის რეპეტიტორი ხარ? შემოგვიერთდი',
  secureNote: 'გადახდას Dodo Payments ამუშავებს. ბარათის მონაცემები ჩვენთან არ ინახება.',
  errors: {
    SLOT_TAKEN: 'ეს დრო უკვე დაკავებულია. აირჩიე სხვა დრო.',
    TOO_SOON: `გაკვეთილი მინიმუმ ${BOOKING_MIN_LEAD_HOURS} საათით ადრე უნდა დაჯავშნო.`,
    TOO_FAR: `გაკვეთილის დაჯავშნა შეიძლება მაქსიმუმ ${BOOKING_MAX_AHEAD_DAYS} დღით ადრე.`,
    OWN_PROFILE: 'საკუთარ თავთან გაკვეთილს ვერ დაჯავშნი.',
    TUTOR_NOT_FOUND: 'ეს რეპეტიტორი აღარ არის ხელმისაწვდომი.',
    default: 'გადახდის გვერდი ვერ გაიხსნა. სცადე თავიდან.',
  },
  reviewTitle: 'ახალი განაცხადები (ადმინი)',
  reviewEmpty: 'განსახილველი განაცხადი არ არის.',
  approve: 'დადასტურება',
  reject: 'უარყოფა',
  reviewError: 'სტატუსი ვერ შეიცვალა. სცადე თავიდან.',
  phoneLabel: 'ტელ.:',
  meetLabel: 'Meet:',
} as const;

export const TEACH_COPY = {
  pageTitle: 'რეპეტიტორის გვერდი',
  statusLabel: 'ანკეტის სტატუსი',
  pendingTitle: 'განაცხადი განიხილება',
  pendingBody: 'ანკეტას გადავამოწმებთ და დადასტურების შემდეგ მოსწავლეების სიაში გამოჩნდები.',
  approvedTitle: 'მოსწავლეები შენთან გაკვეთილს ჯავშნიან',
  approvedBody: 'გადახდილი გაკვეთილები ქვემოთ ჩანს. მოსწავლე შენს Meet-ის ბმულს მითითებულ დროს გამოიყენებს.',
  rejectedTitle: 'განაცხადი ვერ დადასტურდა',
  rejectedBody: 'გადახედე ანკეტას, დააზუსტე კვალიფიკაცია და გამოცდილება და გამოგზავნე თავიდან.',
  editProfile: 'ანკეტის რედაქტირება',
  profileTitle: 'ჩემი ანკეტა',
  lessonsTitle: 'დაჯავშნილი გაკვეთილები',
  lessonsEmpty: 'ჯერ გადახდილი გაკვეთილი არ გაქვს.',
  payoutNote: 'გაკვეთილების ანაზღაურებას პლატფორმა გირიცხავს. დეტალებისთვის ადმინისტრაცია დაგიკავშირდება მითითებულ ნომერზე.',
} as const;

/** Lesson times are shown in Georgian time on every screen (Georgia is UTC+4 all year). */
export const LESSON_TIME_ZONE = 'Asia/Tbilisi';
