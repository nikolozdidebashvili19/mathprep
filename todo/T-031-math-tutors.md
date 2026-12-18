# T-031: Math tutors: registration + paid hourly lessons

Status: 🟡 in progress (code + tests done, verified on Atlas; needs the Dodo tutoring product + a browser run)

## What it does
- **Tutor registration** (`/teach/apply`, math only): full name, age (18+, because students are minors), qualification,
  years of experience + description, phone (admin only), hourly rate in GEL (10–300), and the tutor's own Google Meet link.
  Any signed-in user can apply; the user gets `isTutor: true`, so a tutor without a student grade skips the onboarding and
  lands on `/teach`. Linked from the onboarding screen and from `/tutors`.
- **Review**: every new or edited profile is `pending`. Admins approve/reject on `/tutors` (fold-out "new applications",
  `PATCH /api/tutoring/applications/[tutorId]`). Only `approved` tutors are listed.
- **Tutors page** (`/tutors`, sidebar "რეპეტიტორები"): approved math tutors (cheapest first), "book" → day/time + 1–3 hours
  → total → Dodo checkout. "My lessons" fold-out shows the Meet link once a lesson is paid.
- **Tutor page** (`/teach`): review status, paid lessons (student name, time, amount), profile + edit.

## Decision: Google Meet, not our own video
Chosen for the user (2026-12-18). Our own video needs WebRTC + TURN servers (running cost), recording/moderation and a lot of
upkeep. Each tutor gives a permanent Meet room link; a student sees it only for a paid lesson. Limitation: the link is the
tutor's permanent room, so a student who paid once keeps it. Upgrade path: per-lesson Meet links via the Google Calendar API
(tutor connects Google), or a hosted video SDK (Daily/Whereby) if lessons should stay inside the app.

## Payments
- One Dodo product, **one-time, pay-what-you-want, in GEL**: `DODO_TUTORING_PRODUCT_ID`. The server sets `amount` =
  rate × hours × 100 on each checkout (`dodo.createTutoringCheckout`), metadata `{ userId, bookingId }`.
- Booking = `pending_payment`, holds the slot 30 min (overlap check). A Dodo error cancels it at once.
- The existing webhook (`/api/webhooks/dodo`): `payment.succeeded` with `metadata.bookingId` → `markBookingPaidService`
  (idempotent). The charge also shows in the student's `/payments` history.
- Money arrives in the platform's Dodo balance; **tutors are paid out manually** for now (no commission logic yet).

## Still to do
- Create the Dodo product (test mode), set `DODO_TUTORING_PRODUCT_ID`, run one booking end to end in a browser.
- Tutor availability (weekly hours) instead of free-choice times; tutor confirm/decline; cancellation + refund rules.
- Platform commission + payout records; add tutoring to the terms of service (payments, refunds, minors on video calls).
- Parental consent for minors in 1:1 video lessons (T-027).
