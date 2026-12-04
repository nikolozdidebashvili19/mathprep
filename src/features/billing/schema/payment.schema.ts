import mongoose, { Schema, InferSchemaType } from 'mongoose';

import { PAYMENT_STATUSES } from '@/shared/const/billing.const';

/** One charge Dodo reported by webhook (payment.succeeded / payment.failed): the student's payment history. */
const PaymentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    dodoPaymentId: { type: String, required: true, unique: true },
    dodoSubscriptionId: { type: String, required: false, default: null },
    status: { type: String, enum: [...PAYMENT_STATUSES], required: true },
    /** Smallest currency unit, as Dodo sends it (2900 = 29.00). */
    amount: { type: Number, required: true },
    currency: { type: String, required: true },
    invoiceUrl: { type: String, required: false, default: null },
    paidAt: { type: Date, required: true },
  },
  { timestamps: true }
);

PaymentSchema.index({ userId: 1, paidAt: -1 });

export type PaymentDocument = InferSchemaType<typeof PaymentSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const PaymentModel = mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
