import { NextResponse } from 'next/server';
import { getLesson } from '@/lib/content';
import { lessonAccess } from '@/lib/access';
import { gradeAll, type Answer } from '@/lib/grading';
import { q, track } from '@/lib/db';
import { recordQuestionResults } from '@/lib/feedback';

export async function POST(req: Request) {
  const { course: cs, lesson: ls, answers } = (await req.json().catch(() => ({}))) as { course?: string; lesson?: string; answers?: Record<string, Answer> };
  const found = getLesson(String(cs), String(ls));
  if (!found) return NextResponse.json({ error: 'not found' }, { status: 404 });
  const { course, lesson } = found;
  const { user, allowed } = await lessonAccess(course, lesson);
  if (!allowed) return NextResponse.json({ error: 'Upgrade to Pro to unlock this lesson.' }, { status: 402 });
  const graded = gradeAll(lesson.quiz, answers || {});
  await recordQuestionResults(user?.id ?? null, course.slug, lesson.slug, lesson.quiz, answers || {}, graded.results);
  if (user) {
    await q(
      `INSERT INTO lesson_progress (user_id, course_slug, lesson_slug, quiz_score) VALUES ($1,$2,$3,$4)
       ON CONFLICT (user_id, course_slug, lesson_slug) DO UPDATE SET quiz_score = GREATEST(lesson_progress.quiz_score, EXCLUDED.quiz_score)`,
      [user.id, course.slug, lesson.slug, graded.percent],
    );
    await track('lesson_completed', { course: course.slug, lesson: lesson.slug, score: graded.percent }, user.id);
  }
  return NextResponse.json({ ...graded, saved: !!user });
}
