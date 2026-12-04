import mongoose, { Schema, InferSchemaType } from 'mongoose';

import { SUBSCRIPTION_STATUSES } from '@/shared/const/billing.const';

/**
 * The student's PRO subscription as Dodo Payments last reported it (one per student; a new subscription after an
 * old one ended replaces it). Written only by the Dodo webhook; the plan is derived from it on every request.
 */
const SubscriptionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    dodoCustomerId: { type: String, required: true },
    dodoSubscriptionId: { type: String, required: true },
    productId: { type: String, required: false },
    status: { type: String, enum: [...SUBSCRIPTION_STATUSES], required: true },
    /** Dodo's next_billing_date: PRO lasts until here (plus a short grace while `active`). */
    currentPeriodEnd: { type: Date, required: false },
    /** Cancelled in the portal: stays PRO until currentPeriodEnd, then Dodo sends `cancelled` / `expired`. */
    cancelAtPeriodEnd: { type: Boolean, default: false },
    /** Set by payment.failed, cleared by the next successful payment: the payments page asks for a new card. */
    paymentFailedAt: { type: Date, required: false, default: null },
    /** Timestamp of the newest webhook applied: older events arriving late are ignored. */
    lastEventAt: { type: Date, required: true },
  },
  { timestamps: true }
);

SubscriptionSchema.index({ dodoSubscriptionId: 1 });
SubscriptionSchema.index({ dodoCustomerId: 1 });

export type SubscriptionDocument = InferSchemaType<typeof SubscriptionSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const SubscriptionModel = mongoose.models.Subscription || mongoose.model('Subscription', SubscriptionSchema);
