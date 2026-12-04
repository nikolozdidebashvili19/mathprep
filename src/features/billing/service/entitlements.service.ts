import { attemptRepository } from '@/features/attempt/repository/attempt.repository';
import { subscriptionRepository } from '@/features/billing/repository/subscription.repository';
import { usageEventRepository } from '@/features/billing/repository/usage-event.repository';
import { SubscriptionDocument } from '@/features/billing/schema/subscription.schema';
import { PlanUsage } from '@/features/billing/types/billing.types';
import { diagnosticSessionRepository } from '@/features/diagnostic/repository/diagnostic-session.repository';
import { Plan, PLAN_LIMITS, PlanLimitCode, PlanLimits, RENEWAL_GRACE_DAYS } from '@/shared/const/billing.const';
import { DAY_MS, startOfLocalDay, startOfLocalMonth } from '@/shared/utils/date';

/**
 * Plans and limits. Every check runs on the server (services called by route handlers and server pages); the UI
 * only reacts to the PlanLimitCode a check returns. A check returns null when the action is allowed.
 */

/** PRO while the subscription is paid up: active / past_due up to the period end + grace, cancelled up to the end. */
export function planOf(sub: Pick<SubscriptionDocument, 'status' | 'currentPeriodEnd'> | null, now = new Date()): Plan {
  if (!sub) return 'FREE';
  const end = sub.currentPeriodEnd ? new Date(sub.currentPeriodEnd).getTime() : null;
  if (sub.status === 'active' || sub.status === 'past_due') {
    return end === null || end + RENEWAL_GRACE_DAYS * DAY_MS > now.getTime() ? 'PRO' : 'FREE';
  }
  if (sub.status === 'cancelled') return end !== null && end > now.getTime() ? 'PRO' : 'FREE';
  return 'FREE';
}

export async function getPlanService(userId: string, now = new Date()): Promise<Plan> {
  return planOf(await subscriptionRepository.findByUserId(userId), now);
}

export async function getEntitlementsService(userId: string, now = new Date()): Promise<{ plan: Plan; limits: PlanLimits }> {
  const plan = await getPlanService(userId, now);
  return { plan, limits: PLAN_LIMITS[plan] };
}

const handwritingSince = (limits: PlanLimits, now: Date) => (limits.handwritingGrades.per === 'month' ? startOfLocalMonth(now) : null);

/** Starting a new quick check (resuming an open one is always allowed and never reaches this check). */
export async function checkQuickDiagnosticService(userId: string): Promise<PlanLimitCode | null> {
  const { limits } = await getEntitlementsService(userId);
  if (limits.quickDiagnostics === null) return null;
  return (await diagnosticSessionRepository.countQuickByUser(userId)) >= limits.quickDiagnostics ? 'LIMIT_QUICK_DIAGNOSTIC' : null;
}

/** Starting a new full exam (the full mock). */
export async function checkFullExamService(userId: string): Promise<PlanLimitCode | null> {
  const { limits } = await getEntitlementsService(userId);
  return limits.fullExams ? null : 'LIMIT_FULL_EXAM';
}

/** Opening a course day (0-based): the free plan previews the first days only. */
export async function checkCourseDayService(userId: string, dayIndex: number): Promise<PlanLimitCode | null> {
  const { limits } = await getEntitlementsService(userId);
  return limits.courseDays !== null && dayIndex >= limits.courseDays ? 'LIMIT_COURSE_PREVIEW' : null;
}

/** Answering a practice question: the course-day preview (a lapsed PRO's later days) and the daily allowance. */
export async function checkPracticeAnswerService(userId: string, dayIndex: number, now = new Date()): Promise<PlanLimitCode | null> {
  const { limits } = await getEntitlementsService(userId, now);
  if (limits.courseDays !== null && dayIndex >= limits.courseDays) return 'LIMIT_COURSE_PREVIEW';
  if (limits.practicePerDay === null) return null;
  const today = await attemptRepository.countByContextSince(userId, 'practice', startOfLocalDay(now));
  return today >= limits.practicePerDay ? 'LIMIT_PRACTICE_DAILY' : null;
}

/** Sending one more practice photo to the vision model. */
export async function checkHandwritingGradeService(userId: string, now = new Date()): Promise<PlanLimitCode | null> {
  const { plan, limits } = await getEntitlementsService(userId, now);
  const used = await usageEventRepository.countSince(userId, 'handwriting_grade', handwritingSince(limits, now));
  if (used < limits.handwritingGrades.count) return null;
  return plan === 'PRO' ? 'LIMIT_HANDWRITING_MONTH' : 'LIMIT_HANDWRITING';
}

export async function recordHandwritingGradeService(userId: string): Promise<void> {
  await usageEventRepository.create(userId, 'handwriting_grade');
}

/** Ending the course to plan a new one. */
export async function checkReplanService(userId: string): Promise<PlanLimitCode | null> {
  const { limits } = await getEntitlementsService(userId);
  return limits.replan ? null : 'LIMIT_REPLAN';
}

/** What the student has used of each limit (payments page). */
export async function getPlanUsageService(userId: string, limits: PlanLimits, now = new Date()): Promise<PlanUsage> {
  const [quickDiagnostics, practiceToday, handwritingGrades] = await Promise.all([
    diagnosticSessionRepository.countQuickByUser(userId),
    attemptRepository.countByContextSince(userId, 'practice', startOfLocalDay(now)),
    usageEventRepository.countSince(userId, 'handwriting_grade', handwritingSince(limits, now)),
  ]);
  return { quickDiagnostics, practiceToday, handwritingGrades };
}
