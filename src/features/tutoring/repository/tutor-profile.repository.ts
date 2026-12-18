import { Types } from 'mongoose';

import { TutorProfileDocument, TutorProfileModel } from '@/features/tutoring/schema/tutor-profile.schema';
import { TutorStatus, TutorSubject } from '@/shared/const/tutoring.const';
import { mongo } from '@/shared/lib/mongo';

export type TutorProfileFields = {
  subject: TutorSubject;
  fullName: string;
  age: number;
  qualification: string;
  experienceYears: number;
  experience: string;
  phone: string;
  hourlyRate: number;
  meetLink: string;
  status: TutorStatus;
};

export const tutorProfileRepository = {
  async findById(id: string): Promise<TutorProfileDocument | null> {
    await mongo.connect();
    return TutorProfileModel.findById(id).lean<TutorProfileDocument>().exec();
  },

  async findByUserId(userId: string): Promise<TutorProfileDocument | null> {
    await mongo.connect();
    return TutorProfileModel.findOne({ userId: new Types.ObjectId(userId) }).lean<TutorProfileDocument>().exec();
  },

  async findByIds(ids: string[]): Promise<TutorProfileDocument[]> {
    await mongo.connect();
    return TutorProfileModel.find({ _id: { $in: ids.map((id) => new Types.ObjectId(id)) } }).lean<TutorProfileDocument[]>().exec();
  },

  /** Oldest first for the admin queue; for students the service re-sorts. */
  async findByStatus(status: TutorStatus, subject: TutorSubject): Promise<TutorProfileDocument[]> {
    await mongo.connect();
    return TutorProfileModel.find({ status, subject }).sort({ createdAt: 1 }).lean<TutorProfileDocument[]>().exec();
  },

  /** One profile per user: a second application overwrites the first. */
  async upsertForUser(userId: string, fields: TutorProfileFields): Promise<string> {
    await mongo.connect();
    const doc = await TutorProfileModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      { $set: fields },
      { upsert: true, returnDocument: 'after', projection: { _id: 1 } }
    ).exec();
    return doc._id.toString();
  },

  async setStatus(id: string, status: TutorStatus): Promise<boolean> {
    await mongo.connect();
    const result = await TutorProfileModel.updateOne({ _id: new Types.ObjectId(id) }, { $set: { status } }).exec();
    return result.matchedCount > 0;
  },
};
