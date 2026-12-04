import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/billing/repository/subscription.repository', () => ({ subscriptionRepository: { findByUserId: vi.fn() } }));
vi.mock('@/features/billing/repository/usage-event.repository', () => ({ usageEventRepository: { countSince: vi.fn(), create: vi.fn() } }));
vi.mock('@/features/attempt/repository/attempt.repository', () => ({ attemptRepository: { countByContextSince: vi.fn() } }));
vi.mock('@/features/diagnostic/repository/diagnostic-session.repository', () => ({
  diagnosticSessionRepository: { countQuickByUser: vi.fn() },
}));

import { attemptRepository } from '@/features/attempt/repository/attempt.repository';
import { subscriptionRepository } from '@/features/billing/repository/subscription.repository';
import { usageEventRepository } from '@/features/billing/repository/usage-event.repository';
import { SubscriptionDocument } from '@/features/billing/schema/subscription.schema';
import {
  checkCourseDayService,
  checkFullExamService,
  checkHandwritingGradeService,
  checkPracticeAnswerService,
  checkQuickDiagnosticService,
  checkReplanService,
  planOf,
} from '@/features/billing/service/entitlements.service';
import { diagnosticSessionRepository } from '@/features/diagnostic/repository/diagnostic-session.repository';
import { DAY_MS } from '@/shared/utils/date';

const NOW = new Date('2026-12-10T12:00:00Z');
const USER = '64b000000000000000000001';
const sub = (status: SubscriptionDocument['status'], periodEnd: Date | null) => ({ status, currentPeriodEnd: periodEnd });
const activePro = () => vi.mocked(subscriptionRepository.findByUserId).mockResolvedValue(sub('active', new Date(NOW.getTime() + 20 * DAY_MS)) as SubscriptionDocument);

describe('planOf', () => {
  it('is FREE without a subscription', () => expect(planOf(null, NOW)).toBe('FREE'));

  it('active: PRO until the period end plus a short grace for a late renewal webhook', () => {
    expect(planOf(sub('active', new Date(NOW.getTime() + DAY_MS)), NOW)).toBe('PRO');
    expect(planOf(sub('active', new Date(NOW.getTime() - DAY_MS)), NOW)).toBe('PRO');
    expect(planOf(sub('active', new Date(NOW.getTime() - 4 * DAY_MS)), NOW)).toBe('FREE');
    expect(planOf(sub('active', null), NOW)).toBe('PRO');
  });

  it('cancelled: PRO only for what was paid, no grace', () => {
    expect(planOf(sub('cancelled', new Date(NOW.getTime() + DAY_MS)), NOW)).toBe('PRO');
    expect(planOf(sub('cancelled', new Date(NOW.getTime() - 1000)), NOW)).toBe('FREE');
  });

  it('on_hold, failed, expired, paused, pending: FREE', () => {
    for (const status of ['on_hold', 'failed', 'expired', 'paused', 'pending'] as const) {
      expect(planOf(sub(status, new Date(NOW.getTime() + 10 * DAY_MS)), NOW)).toBe('FREE');
    }
  });
});

describe('plan limits', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(subscriptionRepository.findByUserId).mockResolvedValue(null);
  });

  it('FREE: one quick check; PRO: unlimited', async () => {
    vi.mocked(diagnosticSessionRepository.countQuickByUser).mockResolvedValue(0);
    expect(await checkQuickDiagnosticService(USER)).toBeNull();
    vi.mocked(diagnosticSessionRepository.countQuickByUser).mockResolvedValue(1);
    expect(await checkQuickDiagnosticService(USER)).toBe('LIMIT_QUICK_DIAGNOSTIC');
    activePro();
    expect(await checkQuickDiagnosticService(USER)).toBeNull();
  });

  it('full exams and re-planning are PRO only', async () => {
    expect(await checkFullExamService(USER)).toBe('LIMIT_FULL_EXAM');
    expect(await checkReplanService(USER)).toBe('LIMIT_REPLAN');
    activePro();
    expect(await checkFullExamService(USER)).toBeNull();
    expect(await checkReplanService(USER)).toBeNull();
  });

  it('FREE: course days 1–3 only', async () => {
    expect(await checkCourseDayService(USER, 2)).toBeNull();
    expect(await checkCourseDayService(USER, 3)).toBe('LIMIT_COURSE_PREVIEW');
    activePro();
    expect(await checkCourseDayService(USER, 120)).toBeNull();
  });

  it('FREE: 10 practice answers per Georgian day, counted from local midnight', async () => {
    vi.mocked(attemptRepository.countByContextSince).mockResolvedValue(9);
    expect(await checkPracticeAnswerService(USER, 0, NOW)).toBeNull();
    // 12:00 UTC = 16:00 in Tbilisi; the day began at 20:00 UTC the evening before.
    expect(attemptRepository.countByContextSince).toHaveBeenCalledWith(USER, 'practice', new Date('2026-12-09T20:00:00Z'));
    vi.mocked(attemptRepository.countByContextSince).mockResolvedValue(10);
    expect(await checkPracticeAnswerService(USER, 0, NOW)).toBe('LIMIT_PRACTICE_DAILY');
    expect(await checkPracticeAnswerService(USER, 3, NOW)).toBe('LIMIT_COURSE_PREVIEW');
    activePro();
    expect(await checkPracticeAnswerService(USER, 3, NOW)).toBeNull();
  });

  it('handwriting: FREE 3 ever, PRO 100 per month (no upgrade offered at the PRO limit)', async () => {
    vi.mocked(usageEventRepository.countSince).mockResolvedValue(2);
    expect(await checkHandwritingGradeService(USER, NOW)).toBeNull();
    expect(usageEventRepository.countSince).toHaveBeenLastCalledWith(USER, 'handwriting_grade', null);
    vi.mocked(usageEventRepository.countSince).mockResolvedValue(3);
    expect(await checkHandwritingGradeService(USER, NOW)).toBe('LIMIT_HANDWRITING');

    activePro();
    expect(await checkHandwritingGradeService(USER, NOW)).toBeNull();
    expect(usageEventRepository.countSince).toHaveBeenLastCalledWith(USER, 'handwriting_grade', new Date('2026-11-30T20:00:00Z'));
    vi.mocked(usageEventRepository.countSince).mockResolvedValue(100);
    expect(await checkHandwritingGradeService(USER, NOW)).toBe('LIMIT_HANDWRITING_MONTH');
  });
});
