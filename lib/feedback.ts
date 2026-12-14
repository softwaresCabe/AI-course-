import 'server-only';
import { q } from './db';
import type { Question } from './content/types';
import type { Answer, QResult } from './grading';

/** Store one row per answered objective question, so /admin can show the most-missed questions. */
export async function recordQuestionResults(
  userId: string | null,
  courseSlug: string,
  lessonSlug: string | null,
  questions: Question[],
  answers: Record<string, Answer>,
  results: QResult[],
) {
  const rows = results.filter((r) => {
    const question = questions.find((x) => x.id === r.id);
    const a = answers[r.id];
    const answered = a !== undefined && a !== null && a !== '' && !(Array.isArray(a) && a.length === 0);
    return question && question.type !== 'short' && answered;
  });
  if (!rows.length) return;
  try {
    const values = rows.map((_, i) => `($1,$2,$3,$${i * 2 + 4},$${i * 2 + 5})`).join(',');
    await q(`INSERT INTO question_results (user_id, course_slug, lesson_slug, question_id, correct) VALUES ${values}`, [
      userId,
      courseSlug,
      lessonSlug,
      ...rows.flatMap((r) => [r.id, r.correct]),
    ]);
  } catch (e) {
    console.error('[question_results]', e);
  }
}
