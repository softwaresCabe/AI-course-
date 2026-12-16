import { NextResponse } from 'next/server';
import { getLesson } from '@/lib/content';
import { lessonAccess } from '@/lib/access';
import { quizInput } from '@/lib/answers';
import { gradeAll } from '@/lib/grading';
import { q, track } from '@/lib/db';
import { recordQuestionResults } from '@/lib/feedback';
import { LESSON_PASS_PERCENT } from '@/lib/learning';

export async function POST(req: Request) {
  const input = quizInput.safeParse(await req.json().catch(() => null));
  if (!input.success) return NextResponse.json({error: 'Invalid quiz submission.'}, {status: 400});
  const { course: cs, lesson: ls, answers } = input.data;
  const found = getLesson(String(cs), String(ls));
  if (!found) return NextResponse.json({ error: 'not found' }, { status: 404 });
  const { course, lesson } = found;
  const { user, allowed } = await lessonAccess(course, lesson);
  if (!allowed) return NextResponse.json({ error: 'Upgrade to Pro to unlock this lesson.' }, { status: 402 });
  const graded = gradeAll(lesson.quiz, answers || {});
  await recordQuestionResults(user?.id ?? null, course.slug, lesson.slug, lesson.quiz, answers || {}, graded.results);
  // A lesson is complete once the quiz is passed. Lower scores still feed question stats above, but don't mark it done.
  const completed = graded.percent >= LESSON_PASS_PERCENT;
  let courseDone: number | undefined;
  if (user && completed) {
    await q(
      `INSERT INTO lesson_progress (user_id, course_slug, lesson_slug, quiz_score) VALUES ($1,$2,$3,$4)
       ON CONFLICT (user_id, course_slug, lesson_slug) DO UPDATE SET quiz_score = GREATEST(lesson_progress.quiz_score, EXCLUDED.quiz_score)`,
      [user.id, course.slug, lesson.slug, graded.percent],
    );
    await track('lesson_completed', { course: course.slug, lesson: lesson.slug, score: graded.percent }, user.id);
  }
  if (user) {
    const slugs = new Set(course.lessons.map((l) => l.slug));
    const rows = await q<{ lesson_slug: string }>('SELECT lesson_slug FROM lesson_progress WHERE user_id = $1 AND course_slug = $2', [user.id, course.slug]);
    courseDone = rows.filter((r) => slugs.has(r.lesson_slug)).length;
  }
  return NextResponse.json({ ...graded, saved: !!user, completed, passPercent: LESSON_PASS_PERCENT, courseDone, courseTotal: course.lessons.length });
}
