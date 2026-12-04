import { Types } from 'mongoose';

import { PaymentDocument, PaymentModel } from '@/features/billing/schema/payment.schema';
import { PaymentStatus } from '@/shared/const/billing.const';
import { mongo } from '@/shared/lib/mongo';

export type PaymentRecord = {
  userId: string;
  dodoPaymentId: string;
  dodoSubscriptionId: string | null;
  status: PaymentStatus;
  amount: number;
  currency: string;
  invoiceUrl: string | null;
  paidAt: Date;
};

export const paymentRepository = {
  /** Keyed by Dodo's payment id, so a repeated webhook updates the same row. */
  async upsert(record: PaymentRecord): Promise<void> {
    await mongo.connect();
    const { userId, dodoPaymentId, ...rest } = record;
    await PaymentModel.updateOne(
      { dodoPaymentId },
      { $set: { ...rest, userId: new Types.ObjectId(userId) }, $setOnInsert: { dodoPaymentId } },
      { upsert: true }
    ).exec();
  },

  /** Newest first. */
  async findByUser(userId: string, limit: number): Promise<PaymentDocument[]> {
    await mongo.connect();
    return PaymentModel.find({ userId: new Types.ObjectId(userId) }).sort({ paidAt: -1 }).limit(limit).lean<PaymentDocument[]>().exec();
  },
};
