import { Types } from 'mongoose';

import { ClassroomDocument, ClassroomModel } from '@/features/classroom/schema/classroom.schema';
import { mongo } from '@/shared/lib/mongo';

export type NewClassroom = { teacherId: string; name: string; school: string; joinCode: string };

export const classroomRepository = {
  async findByTeacher(teacherId: string): Promise<ClassroomDocument | null> {
    await mongo.connect();
    return ClassroomModel.findOne({ teacherId: new Types.ObjectId(teacherId) }).lean<ClassroomDocument>().exec();
  },

  async findByJoinCode(joinCode: string): Promise<ClassroomDocument | null> {
    await mongo.connect();
    return ClassroomModel.findOne({ joinCode }).lean<ClassroomDocument>().exec();
  },

  async findByIds(ids: string[]): Promise<ClassroomDocument[]> {
    await mongo.connect();
    return ClassroomModel.find({ _id: { $in: ids.map((id) => new Types.ObjectId(id)) } }).lean<ClassroomDocument[]>().exec();
  },

  /** Throws a duplicate-key error (code 11000) when the join code or the teacher already has a class. */
  async create(data: NewClassroom): Promise<string> {
    await mongo.connect();
    const doc = await ClassroomModel.create({ ...data, teacherId: new Types.ObjectId(data.teacherId) });
    return doc._id.toString();
  },
};
