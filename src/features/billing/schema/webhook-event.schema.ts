import mongoose, { Schema, InferSchemaType } from 'mongoose';

/** Dodo webhook deliveries already applied (by `webhook-id`), so a retried delivery is not applied twice. */
const WebhookEventSchema = new Schema(
  {
    eventId: { type: String, required: true, unique: true },
    type: { type: String, required: true },
    /** Dodo retries for about a day; a 90-day memory is plenty. */
    processedAt: { type: Date, required: true, expires: 60 * 60 * 24 * 90 },
  },
  { timestamps: false }
);

export type WebhookEventDocument = InferSchemaType<typeof WebhookEventSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const WebhookEventModel = mongoose.models.WebhookEvent || mongoose.model('WebhookEvent', WebhookEventSchema);
