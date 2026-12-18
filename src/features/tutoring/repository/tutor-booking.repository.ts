import { Types } from 'mongoose';

import { TutorBookingDocument, TutorBookingModel } from '@/features/tutoring/schema/tutor-booking.schema';
import { BookingStatus } from '@/shared/const/tutoring.const';
import { mongo } from '@/shared/lib/mongo';

export type NewBooking = {
  tutorId: string;
  studentId: string;
  startsAt: Date;
  endsAt: Date;
  hours: number;
  hourlyRate: number;
  amount: number;
  currency: string;
};

export const tutorBookingRepository = {
  async create(booking: NewBooking): Promise<string> {
    await mongo.connect();
    const doc = await TutorBookingModel.create({
      ...booking,
      tutorId: new Types.ObjectId(booking.tutorId),
      studentId: new Types.ObjectId(booking.studentId),
    });
    return doc._id.toString();
  },

  async findById(id: string): Promise<TutorBookingDocument | null> {
    await mongo.connect();
    return TutorBookingModel.findById(id).lean<TutorBookingDocument>().exec();
  },

  /**
   * Bookings of this tutor that overlap [startsAt, endsAt) and still hold the slot: paid ones, and unpaid ones whose
   * checkout started after `holdSince`.
   */
  async countOverlapping(tutorId: string, startsAt: Date, endsAt: Date, holdSince: Date): Promise<number> {
    await mongo.connect();
    return TutorBookingModel.countDocuments({
      tutorId: new Types.ObjectId(tutorId),
      startsAt: { $lt: endsAt },
      endsAt: { $gt: startsAt },
      $or: [{ status: 'paid' }, { status: 'pending_payment', createdAt: { $gte: holdSince } }],
    }).exec();
  },

  /** Newest lesson first. */
  async findByStudent(studentId: string, limit: number): Promise<TutorBookingDocument[]> {
    await mongo.connect();
    return TutorBookingModel.find({ studentId: new Types.ObjectId(studentId), status: { $ne: 'cancelled' } })
      .sort({ startsAt: -1 })
      .limit(limit)
      .lean<TutorBookingDocument[]>()
      .exec();
  },

  /** Soonest lesson first. */
  async findByTutorAndStatus(tutorId: string, status: BookingStatus, limit: number): Promise<TutorBookingDocument[]> {
    await mongo.connect();
    return TutorBookingModel.find({ tutorId: new Types.ObjectId(tutorId), status })
      .sort({ startsAt: 1 })
      .limit(limit)
      .lean<TutorBookingDocument[]>()
      .exec();
  },

  async markPaid(id: string, dodoPaymentId: string, paidAt: Date): Promise<boolean> {
    await mongo.connect();
    const result = await TutorBookingModel.updateOne(
      { _id: new Types.ObjectId(id) },
      { $set: { status: 'paid', dodoPaymentId, paidAt } }
    ).exec();
    return result.matchedCount > 0;
  },

  async setStatus(id: string, status: BookingStatus): Promise<void> {
    await mongo.connect();
    await TutorBookingModel.updateOne({ _id: new Types.ObjectId(id) }, { $set: { status } }).exec();
  },
};
