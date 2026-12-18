import mongoose, { Schema, InferSchemaType } from 'mongoose';

import { TUTOR_STATUSES, TUTOR_SUBJECTS } from '@/shared/const/tutoring.const';

/** A tutor's application and public profile (one per user). Only `approved` profiles are listed to students. */
const TutorProfileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    subject: { type: String, enum: [...TUTOR_SUBJECTS], default: 'math', required: true },
    fullName: { type: String, required: true },
    age: { type: Number, required: true },
    qualification: { type: String, required: true },
    experienceYears: { type: Number, required: true },
    experience: { type: String, required: true },
    /** Admin-only contact; never sent to students. */
    phone: { type: String, required: true },
    /** Whole GEL per hour. */
    hourlyRate: { type: Number, required: true },
    /** The tutor's own Google Meet room; shown to a student only for a paid lesson. */
    meetLink: { type: String, required: true },
    status: { type: String, enum: [...TUTOR_STATUSES], default: 'pending', required: true },
  },
  { timestamps: true }
);

TutorProfileSchema.index({ status: 1, subject: 1 });

export type TutorProfileDocument = InferSchemaType<typeof TutorProfileSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const TutorProfileModel = mongoose.models.TutorProfile || mongoose.model('TutorProfile', TutorProfileSchema);
