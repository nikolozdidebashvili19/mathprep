import { WebhookEventModel } from '@/features/billing/schema/webhook-event.schema';
import { mongo } from '@/shared/lib/mongo';

export const webhookEventRepository = {
  async exists(eventId: string): Promise<boolean> {
    await mongo.connect();
    return (await WebhookEventModel.exists({ eventId }).exec()) !== null;
  },

  /** Idempotent: recording the same delivery twice is a no-op. */
  async record(eventId: string, type: string): Promise<void> {
    await mongo.connect();
    await WebhookEventModel.updateOne({ eventId }, { $setOnInsert: { eventId, type, processedAt: new Date() } }, { upsert: true }).exec();
  },
};
