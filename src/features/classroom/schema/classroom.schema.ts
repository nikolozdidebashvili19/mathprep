import mongoose, { Schema, InferSchemaType } from 'mongoose';

/** A teacher's class (one per teacher). Students join it with `joinCode` to share their progress. */
const ClassroomSchema = new Schema(
  {
    teacherId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: true },
    school: { type: String, required: false, default: '' },
    joinCode: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

export type ClassroomDocument = InferSchemaType<typeof ClassroomSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const ClassroomModel = mongoose.models.Classroom || mongoose.model('Classroom', ClassroomSchema);
