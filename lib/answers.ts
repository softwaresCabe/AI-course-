import { z } from 'zod';

const answer = z.union([z.number(), z.array(z.int()).max(100), z.string().max(4000), z.null()]);
export const quizInput = z.object({
  course: z.string(),
  lesson: z.string(),
  answers: z.record(z.string(), answer).default({}),
});
export const examInput = quizInput.omit({lesson: true}).extend({
  project: z.string(),
  name: z.string(),
  requestId: z.uuid().optional(),
});
