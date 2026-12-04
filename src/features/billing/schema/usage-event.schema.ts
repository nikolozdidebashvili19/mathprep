import mongoose, { Schema, InferSchemaType } from 'mongoose';

import { USAGE_KINDS } from '@/shared/const/billing.const';

/**
 * One use of a metered feature (a practice photo sent to the vision model). Counted for plan limits; kept as
 * events, not a counter, so a retake (which replaces the WorkPhoto) still counts as the model call it is.
 */
const UsageEventSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    kind: { type: String, enum: [...USAGE_KINDS], required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

UsageEventSchema.index({ userId: 1, kind: 1, createdAt: -1 });

export type UsageEventDocument = InferSchemaType<typeof UsageEventSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const UsageEventModel = mongoose.models.UsageEvent || mongoose.model('UsageEvent', UsageEventSchema);
