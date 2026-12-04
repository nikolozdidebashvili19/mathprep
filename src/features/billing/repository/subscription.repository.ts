import { Types } from 'mongoose';

import { SubscriptionDocument, SubscriptionModel } from '@/features/billing/schema/subscription.schema';
import { SubscriptionStatus } from '@/shared/const/billing.const';
import { mongo } from '@/shared/lib/mongo';

export type SubscriptionUpdate = {
  dodoCustomerId: string;
  dodoSubscriptionId: string;
  productId: string | null;
  status: SubscriptionStatus;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  lastEventAt: Date;
};

export const subscriptionRepository = {
  async findByUserId(userId: string): Promise<SubscriptionDocument | null> {
    await mongo.connect();
    return SubscriptionModel.findOne({ userId: new Types.ObjectId(userId) }).lean<SubscriptionDocument>().exec();
  },

  async findByDodoSubscriptionId(dodoSubscriptionId: string): Promise<SubscriptionDocument | null> {
    await mongo.connect();
    return SubscriptionModel.findOne({ dodoSubscriptionId }).lean<SubscriptionDocument>().exec();
  },

  async findByDodoCustomerId(dodoCustomerId: string): Promise<SubscriptionDocument | null> {
    await mongo.connect();
    return SubscriptionModel.findOne({ dodoCustomerId }).sort({ updatedAt: -1 }).lean<SubscriptionDocument>().exec();
  },

  /** Creates or replaces the student's subscription state. */
  async upsertForUser(userId: string, update: SubscriptionUpdate): Promise<void> {
    await mongo.connect();
    await SubscriptionModel.updateOne({ userId: new Types.ObjectId(userId) }, { $set: update }, { upsert: true }).exec();
  },

  async setPaymentFailedAt(dodoSubscriptionId: string, at: Date | null): Promise<number> {
    await mongo.connect();
    const result = await SubscriptionModel.updateOne({ dodoSubscriptionId }, { $set: { paymentFailedAt: at } }).exec();
    return result.matchedCount;
  },
};
