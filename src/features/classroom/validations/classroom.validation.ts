import { z } from 'zod';

import { CLASSROOM_SETUP_COPY, JOIN_CODE_LENGTH, MY_TEACHERS_COPY } from '@/shared/const/classroom.const';

/** Teacher sign-up: the class they create. */
export const CreateClassroomSchema = z.object({
  name: z.string().trim().min(2, CLASSROOM_SETUP_COPY.nameError).max(80, CLASSROOM_SETUP_COPY.nameError),
  school: z.string().trim().max(120, CLASSROOM_SETUP_COPY.schoolError),
});
export type CreateClassroomType = z.infer<typeof CreateClassroomSchema>;

/** Student: share progress with a teacher. Spaces are dropped and letters upper-cased, so "k7m 2qx" works. */
export const JoinClassroomSchema = z.object({
  code: z
    .string()
    .transform((value) => value.replace(/\s+/g, '').toUpperCase())
    .pipe(z.string().length(JOIN_CODE_LENGTH, MY_TEACHERS_COPY.codeError)),
});
export type JoinClassroomType = z.input<typeof JoinClassroomSchema>;
