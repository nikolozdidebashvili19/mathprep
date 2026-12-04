# T-030: PRO subscription (Dodo Payments) + plan limits

Status: 🟡 in progress (code done and tested; needs Dodo test-mode keys and a browser run)

## Plans
- **FREE** (default): 1 quick check, course days 1–3, 10 practice questions per Georgian day, 3 handwriting photo checks in total. No full exams, no re-planning.
- **PRO**: 29 GEL/month (Dodo product with Adaptive Currency). Unlimited diagnostics and practice, full course, re-planning, full mock, 100 handwriting photo checks per month.

Limits live in `src/shared/const/billing.const.ts` (`PLAN_LIMITS`). Checks live in `src/features/billing/service/entitlements.service.ts` (this replaces the spec's `src/lib/entitlements.ts`, per decision 2). The plan is derived from the stored Subscription on each request.

## Where limits are enforced (server side)
| Limit | Service | Code (403) |
|---|---|---|
| quick check | `startQuickCheckService` (new sessions only; resuming is free) | `LIMIT_QUICK_DIAGNOSTIC` |
| full exam (full mock) | `startDiagnosticService` (new sessions only) | `LIMIT_FULL_EXAM` |
| course preview | `startDayPracticeService`, `answerPracticeService` | `LIMIT_COURSE_PREVIEW` |
| practice/day | `answerPracticeService` (questions only, theory cards free) | `LIMIT_PRACTICE_DAILY` |
| handwriting | `practicePhotoService` (each photo sent to the model counts, retakes too) | `LIMIT_HANDWRITING` / `_MONTH` |
| re-plan | `abandonCourseService` | `LIMIT_REPLAN` |

Quick-check photos do **not** count as handwriting checks: they belong to the diagnostic (12 photos would use up the free allowance in one check).

## Payments
- `POST /api/checkout`: Dodo checkout session, `metadata.userId`, return to `/payments?checkout=done`.
- `POST /api/billing/portal`: customer portal link (cancel, change card).
- `POST /api/webhooks/dodo`: Standard Webhooks signature check, dedupe by `webhook-id` (WebhookEvent), late or older events ignored (`lastEventAt`), `subscription.*` stores Dodo's status + next_billing_date, and `payment.failed`/`succeeded` sets or clears a "renew your card" flag.
- `/payments` (sidebar "გადახდები"): plan banner (upgrade, or manage in the portal), FREE vs PRO comparison, payment history (Payment rows stored from payment.* webhooks, keyed by Dodo payment id), usage. An `on_hold` subscription gets "manage" (fix the card), not a second checkout (checkout returns 409 `SUBSCRIPTION_ON_HOLD`).
- PRO = `active`/`past_due` up to the period end + 3 days of grace, or `cancelled` up to the period end.

## Still to do
- [ ] Dodo dashboard (test mode): create the PRO product (29 GEL monthly, Adaptive Currency on), add a webhook at `<NEXTAUTH_URL>/api/webhooks/dodo`, and put `DODO_API_KEY`, `DODO_WEBHOOK_SECRET` and `DODO_PRO_PRODUCT_ID` in `.env`.
- [ ] Locally: forward webhooks to localhost (a tunnel), make a test card payment, and check that `/payments` shows PRO. Then cancel in the portal.
- [ ] Browser check: the upgrade prompts (quick check, full exam, course day 4, the 11th question, photo, re-plan) and the `/payments` page.
- [ ] Before live: `DODO_ENVIRONMENT=live_mode` and live keys.
- [ ] Weekly re-plan (T-023) and final mock (T-025) read `PLAN_LIMITS.*.replan / finalMock` once built.
