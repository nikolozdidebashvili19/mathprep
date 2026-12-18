import mongoose, { Schema, InferSchemaType } from 'mongoose';

import { BOOKING_STATUSES } from '@/shared/const/tutoring.const';

/** One paid-per-hour lesson a student booked with a tutor. Becomes `paid` when Dodo's payment.succeeded webhook arrives. */
const TutorBookingSchema = new Schema(
  {
    tutorId: { type: Schema.Types.ObjectId, ref: 'TutorProfile', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    hours: { type: Number, required: true },
    /** The tutor's rate when booked, whole GEL. */
    hourlyRate: { type: Number, required: true },
    /** Smallest currency unit, as Dodo takes it (5000 = 50.00 GEL). */
    amount: { type: Number, required: true },
    currency: { type: String, required: true },
    status: { type: String, enum: [...BOOKING_STATUSES], default: 'pending_payment', required: true },
    dodoPaymentId: { type: String, required: false, default: null },
    paidAt: { type: Date, required: false, default: null },
  },
  { timestamps: true }
);

TutorBookingSchema.index({ tutorId: 1, startsAt: 1 });
TutorBookingSchema.index({ studentId: 1, startsAt: -1 });

export type TutorBookingDocument = InferSchemaType<typeof TutorBookingSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const TutorBookingModel = mongoose.models.TutorBooking || mongoose.model('TutorBooking', TutorBookingSchema);
