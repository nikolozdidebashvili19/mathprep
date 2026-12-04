import { Types } from 'mongoose';

import { UsageEventModel } from '@/features/billing/schema/usage-event.schema';
import { UsageKind } from '@/shared/const/billing.const';
import { mongo } from '@/shared/lib/mongo';

export const usageEventRepository = {
  async create(userId: string, kind: UsageKind): Promise<void> {
    await mongo.connect();
    await UsageEventModel.create({ userId: new Types.ObjectId(userId), kind });
  },

  /** Uses since `since` (null = ever). */
  async countSince(userId: string, kind: UsageKind, since: Date | null): Promise<number> {
    await mongo.connect();
    return UsageEventModel.countDocuments({
      userId: new Types.ObjectId(userId),
      kind,
      ...(since ? { createdAt: { $gte: since } } : {}),
    }).exec();
  },
};
