import { Types } from 'mongoose';

import { ClassroomMemberDocument, ClassroomMemberModel } from '@/features/classroom/schema/classroom-member.schema';
import { mongo } from '@/shared/lib/mongo';

export type NewMember = { classroomId: string; teacherId: string; studentId: string };

export const classroomMemberRepository = {
  async create(data: NewMember): Promise<string> {
    await mongo.connect();
    const doc = await ClassroomMemberModel.create({
      classroomId: new Types.ObjectId(data.classroomId),
      teacherId: new Types.ObjectId(data.teacherId),
      studentId: new Types.ObjectId(data.studentId),
    });
    return doc._id.toString();
  },

  async findById(id: string): Promise<ClassroomMemberDocument | null> {
    await mongo.connect();
    return ClassroomMemberModel.findById(id).lean<ClassroomMemberDocument>().exec();
  },

  /** Oldest member first (the order students joined). */
  async findByClassroom(classroomId: string): Promise<ClassroomMemberDocument[]> {
    await mongo.connect();
    return ClassroomMemberModel.find({ classroomId: new Types.ObjectId(classroomId) }).sort({ createdAt: 1 }).lean<ClassroomMemberDocument[]>().exec();
  },

  async findByStudent(studentId: string): Promise<ClassroomMemberDocument[]> {
    await mongo.connect();
    return ClassroomMemberModel.find({ studentId: new Types.ObjectId(studentId) }).sort({ createdAt: 1 }).lean<ClassroomMemberDocument[]>().exec();
  },

  async findOne(classroomId: string, studentId: string): Promise<ClassroomMemberDocument | null> {
    await mongo.connect();
    return ClassroomMemberModel.findOne({
      classroomId: new Types.ObjectId(classroomId),
      studentId: new Types.ObjectId(studentId),
    }).lean<ClassroomMemberDocument>().exec();
  },

  async countByClassroom(classroomId: string): Promise<number> {
    await mongo.connect();
    return ClassroomMemberModel.countDocuments({ classroomId: new Types.ObjectId(classroomId) }).exec();
  },

  async deleteById(id: string): Promise<boolean> {
    await mongo.connect();
    const result = await ClassroomMemberModel.deleteOne({ _id: new Types.ObjectId(id) }).exec();
    return result.deletedCount > 0;
  },
};
