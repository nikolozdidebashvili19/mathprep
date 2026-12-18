import mongoose, { Schema, InferSchemaType } from 'mongoose';

/** A student who shares their progress with a class's teacher. Deleting it stops the sharing. */
const ClassroomMemberSchema = new Schema(
  {
    classroomId: { type: Schema.Types.ObjectId, ref: 'Classroom', required: true },
    teacherId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

ClassroomMemberSchema.index({ classroomId: 1, studentId: 1 }, { unique: true });
ClassroomMemberSchema.index({ studentId: 1 });

export type ClassroomMemberDocument = InferSchemaType<typeof ClassroomMemberSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const ClassroomMemberModel = mongoose.models.ClassroomMember || mongoose.model('ClassroomMember', ClassroomMemberSchema);
