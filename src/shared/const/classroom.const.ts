/**
 * Teacher accounts (T-032). A teacher creates one class and gets a join code. A student shares their progress by
 * entering that code, and can stop sharing at any time. Students are minors, so the student is always the one who
 * decides who sees their progress. Teachers see progress only: no photos, answers or email.
 */

/** No 0/O, 1/I/L: codes are read aloud and copied from a board. */
export const JOIN_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const JOIN_CODE_LENGTH = 6;
/** Tries before giving up when a random code is already taken. */
export const JOIN_CODE_ATTEMPTS = 5;

export const MAX_STUDENTS_PER_CLASS = 60;
export const MAX_TEACHERS_PER_STUDENT = 5;

export const CLASSROOM_SETUP_COPY = {
  title: 'მასწავლებლის ანგარიში',
  description: 'შექმენი კლასი და მიიღე კოდი. მოსწავლეები კოდით შემოგიერთდებიან და შენ მათ პროგრესს დაინახავ.',
  name: 'კლასის სახელი',
  namePlaceholder: 'მაგ. მე-12 ა, მათემატიკა',
  school: 'სკოლა (არასავალდებულო)',
  schoolPlaceholder: 'მაგ. თბილისის 51-ე საჯარო სკოლა',
  submit: 'კლასის შექმნა',
  submitting: 'იქმნება...',
  error: 'კლასი ვერ შეიქმნა. სცადე თავიდან.',
  back: 'უკან',
  nameError: 'შეიყვანე კლასის სახელი (მინიმუმ 2 სიმბოლო)',
  schoolError: 'სკოლის სახელი ძალიან გრძელია',
} as const;

export const CLASSROOM_COPY = {
  pageTitle: 'ჩემი კლასი',
  codeLabel: 'შემოერთების კოდი',
  codeHint: 'მოსწავლეებს მიეცი ეს კოდი. ისინი შეიყვანენ მას გვერდზე „პროგრესი" → „ჩემი მასწავლებლები".',
  copy: 'კოპირება',
  copied: 'დაკოპირდა',
  studentsTitle: 'მოსწავლეები',
  studentsEmpty: 'ჯერ არცერთი მოსწავლე არ შემოგიერთდა. გაუზიარე კოდი.',
  activeToday: 'დღეს ივარჯიშა',
  notActiveToday: 'დღეს არ უვარჯიშია',
  streak: (days: number) => `${days} დღე ზედიზედ`,
  weekActive: (days: number) => `ამ კვირაში ${days} დღე`,
  noCourse: 'კურსი ჯერ არ დაუწყია',
  course: (done: number, total: number) => `კურსი: ${done} / ${total} დღე`,
  mastery: (percent: number) => `ათვისება ${percent}%`,
  open: 'დეტალურად',
  remove: 'კლასიდან წაშლა',
  removeConfirm: 'წავშალო მოსწავლე კლასიდან? მისი პროგრესი აღარ გამოჩნდება.',
  removeError: 'ვერ წაიშალა. სცადე თავიდან.',
  privacyNote: 'მოსწავლეები თავად წყვეტენ, გაგიზიარონ თუ არა პროგრესი, და ნებისმიერ დროს შეუძლიათ გაზიარების შეწყვეტა. ფოტოები და პასუხები არ ჩანს.',
} as const;

export const CLASSROOM_STUDENT_COPY = {
  back: 'კლასში დაბრუნება',
  bannerLabel: 'მოსწავლის პროგრესი',
  streakLabel: 'დღე ზედიზედ',
  bestStreak: 'რეკორდი',
  xp: 'XP',
  weakTitle: 'ბოლო დიაგნოსტიკის სუსტი თემები',
  weakEmpty: 'დიაგნოსტიკა ჯერ არ გაუვლია.',
  notFound: 'ეს მოსწავლე შენს კლასში აღარ არის.',
} as const;

/** Student side: the "my teachers" fold-out on /progress. */
export const MY_TEACHERS_COPY = {
  title: 'ჩემი მასწავლებლები',
  intro: 'მასწავლებლის კოდით მას შენი პროგრესი გაუზიარე: სერია, XP, კურსი და უნარები. ფოტოები და პასუხები არ ჩანს.',
  codeLabel: 'მასწავლებლის კოდი',
  codePlaceholder: 'მაგ. K7M2QX',
  join: 'გაზიარება',
  joining: 'მოწმდება...',
  empty: 'ჯერ არცერთ მასწავლებელს არ უზიარებ პროგრესს.',
  stop: 'გაზიარების შეწყვეტა',
  stopConfirm: 'შევწყვიტო ამ მასწავლებლისთვის პროგრესის გაზიარება?',
  codeError: 'კოდი 6 სიმბოლოსგან შედგება',
  errors: {
    CODE_NOT_FOUND: 'ასეთი კოდი ვერ მოიძებნა. შეამოწმე და სცადე თავიდან.',
    ALREADY_JOINED: 'ამ მასწავლებელს უკვე უზიარებ პროგრესს.',
    OWN_CLASS: 'საკუთარ კლასს ვერ შემოუერთდები.',
    CLASS_FULL: 'ეს კლასი სავსეა.',
    TOO_MANY_TEACHERS: `მაქსიმუმ ${MAX_TEACHERS_PER_STUDENT} მასწავლებელს შეგიძლია გაუზიარო.`,
    default: 'ვერ მოხერხდა. სცადე თავიდან.',
  },
} as const;
