export const PLANS = ['FREE', 'PRO'] as const;
export type Plan = (typeof PLANS)[number];

/** PRO price shown in the UI. The real price lives on the Dodo product (Adaptive Currency converts it abroad). */
export const PRO_PRICE_GEL = 29;

/** Dodo subscription statuses (dodopayments SubscriptionStatus), stored as received. */
export const SUBSCRIPTION_STATUSES = ['pending', 'active', 'on_hold', 'paused', 'cancelled', 'failed', 'expired', 'past_due'] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

/**
 * `active` / `past_due` keep PRO up to this long after the period end, so a renewal webhook that arrives late never
 * locks out a paying student. Failed renewals come as `on_hold`, which ends PRO at once.
 */
export const RENEWAL_GRACE_DAYS = 3;

export const PAYMENT_STATUSES = ['succeeded', 'failed'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/** Payments shown on the payments page (a monthly plan: two years of history). */
export const PAYMENT_HISTORY_LIMIT = 24;

export const USAGE_KINDS = ['handwriting_grade'] as const;
export type UsageKind = (typeof USAGE_KINDS)[number];

/** `null` = unlimited. Handwriting grades = practice photo analyses (quick-check photos are part of the diagnostic). */
export type PlanLimits = {
  quickDiagnostics: number | null;
  fullExams: boolean;
  courseDays: number | null;
  practicePerDay: number | null;
  handwritingGrades: { count: number; per: 'total' | 'month' };
  replan: boolean;
  finalMock: boolean;
};

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  FREE: {
    quickDiagnostics: 1,
    fullExams: false,
    courseDays: 3,
    practicePerDay: 10,
    handwritingGrades: { count: 3, per: 'total' },
    replan: false,
    finalMock: false,
  },
  PRO: {
    quickDiagnostics: null,
    fullExams: true,
    courseDays: null,
    practicePerDay: null,
    handwritingGrades: { count: 100, per: 'month' },
    replan: true,
    finalMock: true,
  },
};

/** Error codes services return (status 403) when a plan limit stops an action. The UI shows an upgrade prompt. */
export const PLAN_LIMIT_CODES = [
  'LIMIT_QUICK_DIAGNOSTIC',
  'LIMIT_FULL_EXAM',
  'LIMIT_COURSE_PREVIEW',
  'LIMIT_PRACTICE_DAILY',
  'LIMIT_HANDWRITING',
  'LIMIT_HANDWRITING_MONTH',
  'LIMIT_REPLAN',
] as const;
export type PlanLimitCode = (typeof PLAN_LIMIT_CODES)[number];

export const PLAN_LIMIT_STATUS = 403;

export const isPlanLimitCode = (value: string | null | undefined): value is PlanLimitCode =>
  PLAN_LIMIT_CODES.some((code) => code === value);

/** Title + body of the upgrade prompt for each limit. `upgrade: false` = already PRO, nothing to buy. */
export const PLAN_LIMIT_COPY: Record<PlanLimitCode, { title: string; body: string; upgrade: boolean }> = {
  LIMIT_QUICK_DIAGNOSTIC: {
    title: 'უფასო სწრაფი შემოწმება უკვე გაიარე',
    body: 'უფასო გეგმაში ერთი სწრაფი შემოწმებაა. PRO-ით რამდენჯერაც გინდა, იმდენჯერ შეამოწმებ, როგორ წინაურდები.',
    upgrade: true,
  },
  LIMIT_FULL_EXAM: {
    title: 'სრული საცდელი გამოცდა PRO-შია',
    body: 'გამოცდის სრული ვარიანტები ნამდვილი გამოცდის ფორმატით მხოლოდ PRO გეგმაშია.',
    upgrade: true,
  },
  LIMIT_COURSE_PREVIEW: {
    title: 'კურსის 3 უფასო დღე დასრულდა',
    body: 'სწავლის გასაგრძელებლად გადადი PRO-ზე: გაიხსნება მთელი კურსი, ყოველკვირეული გადაგეგმვა და საბოლოო საცდელი გამოცდა.',
    upgrade: true,
  },
  LIMIT_PRACTICE_DAILY: {
    title: 'დღევანდელი 10 უფასო ამოცანა ამოხსენი',
    body: 'ხვალ ისევ 10 ამოცანა დაგხვდება. PRO-ით ვარჯიში შეუზღუდავია.',
    upgrade: true,
  },
  LIMIT_HANDWRITING: {
    title: 'ფოტოს 3 უფასო შემოწმება ამოიწურა',
    body: 'PRO-ით თვეში 100 ამოხსნის ფოტოს შეამოწმებ და ზუსტად გაიგებ, სად შეცდი.',
    upgrade: true,
  },
  LIMIT_HANDWRITING_MONTH: {
    title: 'ამ თვის 100 შემოწმება ამოიწურა',
    body: 'ახალი თვის დასაწყისში ისევ 100 შემოწმება გექნება. მანამდე მინიშნებები და ამოხსნები ჩვეულებრივ მუშაობს.',
    upgrade: false,
  },
  LIMIT_REPLAN: {
    title: 'კურსის თავიდან დაგეგმვა PRO-შია',
    body: 'PRO-ით კურსს ყოველ კვირას შენს პროგრესს ვუსადაგებთ და თავიდანაც დაგეგმავ, როცა გინდა.',
    upgrade: true,
  },
};

export const PLAN_NAMES: Record<Plan, string> = { FREE: 'უფასო', PRO: 'PRO' };

export const PRO_BENEFITS = [
  'შეუზღუდავი დიაგნოსტიკა და ვარჯიში',
  'მთელი კურსი, ყოველკვირეული გადაგეგმვა და საბოლოო საცდელი გამოცდა',
  'თვეში 100 ამოხსნის ფოტოს შემოწმება',
];

/** Plan comparison on the payments page: one row per limit, FREE value vs PRO value. */
export const PLAN_FEATURES: { label: string; free: string; pro: string }[] = [
  { label: 'სწრაფი შემოწმება', free: '1-ჯერ', pro: 'შეუზღუდავი' },
  { label: 'სრული საცდელი გამოცდა', free: '—', pro: 'შეუზღუდავი' },
  { label: 'კურსი', free: 'პირველი 3 დღე', pro: 'მთელი კურსი' },
  { label: 'ვარჯიში', free: 'დღეში 10 ამოცანა', pro: 'შეუზღუდავი' },
  { label: 'ამოხსნის ფოტოს შემოწმება', free: 'სულ 3', pro: 'თვეში 100' },
  { label: 'კურსის გადაგეგმვა', free: '—', pro: 'ყოველ კვირას' },
];

export const BILLING_COPY = {
  pageTitle: 'გადახდები',
  freeBannerLabel: 'შენი გეგმა: უფასო',
  freeBannerTitle: 'გახსენი მთელი კურსი PRO-ით',
  freeBannerBody: 'შეუზღუდავი ვარჯიში, სრული საცდელი გამოცდები და თვეში 100 ფოტოს შემოწმება.',
  proBannerLabel: 'შენი გეგმა',
  proBannerTitle: 'PRO აქტიურია',
  compareTitle: 'გეგმების შედარება',
  currentPlan: 'მიმდინარე',
  free: 'უფასო',
  freePrice: '0 ₾',
  historyTitle: 'გადახდების ისტორია',
  historyEmpty: 'ჯერ არცერთი გადახდა არ გაქვს.',
  paymentSucceeded: 'გადახდილია',
  paymentFailedLabel: 'ვერ შესრულდა',
  invoice: 'ქვითარი',
  secureNote: 'გადახდას Dodo Payments ამუშავებს. ბარათის მონაცემები ჩვენთან არ ინახება. გაუქმება ნებისმიერ დროს შეგიძლია.',
  planTitle: 'შენი გეგმა',
  pricePerMonth: `${PRO_PRICE_GEL} ₾ / თვეში`,
  upgradeCta: 'გადადი PRO-ზე',
  upgradeLater: 'მოგვიანებით',
  checkoutError: 'გადახდის გვერდი ვერ გაიხსნა. სცადე თავიდან.',
  alreadyPro: 'PRO უკვე ჩართული გაქვს.',
  manageCta: 'გამოწერის მართვა',
  manageHint: 'გაუქმება, ბარათის შეცვლა და ქვითრები',
  portalError: 'მართვის გვერდი ვერ გაიხსნა. სცადე თავიდან.',
  renewsOn: 'შემდეგი გადახდა:',
  endsOn: 'გამოწერა გაუქმებულია. PRO მოქმედებს ამ დღემდე:',
  paymentFailed: 'ბოლო გადახდა ვერ შესრულდა. განაახლე ბარათი, რომ PRO არ შეჩერდეს.',
  onHold: 'გადახდა ვერ შესრულდა, ამიტომ PRO შეჩერებულია. განაახლე ბარათი და ისევ ჩაირთვება.',
  checkoutReturned: 'მადლობა! გადახდას ვამოწმებთ: PRO რამდენიმე წამში ჩაირთვება. თუ არ ჩაირთო, განაახლე გვერდი.',
  usageTitle: 'ამ დრომდე გამოყენებული',
  usageQuick: 'სწრაფი შემოწმება',
  usagePracticeToday: 'დღევანდელი ამოცანები',
  usageHandwriting: 'ფოტოს შემოწმება',
  usageHandwritingMonth: 'ფოტოს შემოწმება ამ თვეში',
  unlimited: 'შეუზღუდავი',
};

/** Public /pricing page. Plan rows come from PLAN_FEATURES; the price from PRO_PRICE_GEL. */
export const PRICING_COPY = {
  pageTitle: 'ფასები',
  intro: 'დაიწყე უფასოდ. როცა მზად იქნები, PRO მთელ კურსს გაგიხსნის.',
  bannerLabel: 'PRO გეგმა',
  bannerTitle: `${PRO_PRICE_GEL} ₾ თვეში`,
  bannerBody: 'ყოველთვიური გამოწერა. გაუქმება ნებისმიერ დროს, ერთი ღილაკით.',
  startFree: 'დაიწყე უფასოდ',
  goPro: 'გადადი PRO-ზე',
  detailsTitle: 'გადახდის დეტალები',
  termsLink: 'მომსახურების პირობები',
  privacyLink: 'კონფიდენციალურობის პოლიტიკა',
  legalNote: 'გამოწერით ეთანხმები',
  and: 'და',
};

/** Billing facts shown on /pricing (fold-out). Keep in sync with the "Payments" section of TERMS_SECTIONS. */
export const PRICING_DETAILS: string[] = [
  `PRO ღირს ${PRO_PRICE_GEL} ₾ თვეში. თანხა ყოველ თვე ავტომატურად ჩამოგეჭრება იმ დღეს, როცა გამოიწერე, სანამ არ გააუქმებ.`,
  'საქართველოს ფარგლებს გარეთ ფასი შეიძლება ადგილობრივ ვალუტაში გამოჩნდეს. საბოლოო თანხა, საჭიროების შემთხვევაში გადასახადის ჩათვლით, გადახდამდე ' +
    'ჩანს გადახდის გვერდზე.',
  'გადახდას ამუშავებს Dodo Payments, რომელიც ოფიციალური გამყიდველია (Merchant of Record). ბარათის მონაცემები ჩვენთან არ ინახება.',
  'გაუქმება შეგიძლია ნებისმიერ დროს: „გადახდები" → „გამოწერის მართვა". PRO მოქმედებს გადახდილი პერიოდის ბოლომდე, შემდეგ ანგარიში უფასო გეგმაზე ' +
    'გადადის. პროგრესი არ იკარგება.',
  'თუ თანხა შეცდომით ჩამოგეჭრა ან PRO არ ჩაირთო, მოგვწერე გადახდიდან 14 დღის განმავლობაში და თანხას დაგიბრუნებთ. უკვე დაწყებული თვის ნაწილობრივი ' +
    'დაბრუნება არ ხდება.',
  'თუ ფასი შეიცვლება, მოქმედ გამომწერებს წინასწარ, მინიმუმ 30 დღით ადრე შევატყობინებთ ელფოსტით.',
];
