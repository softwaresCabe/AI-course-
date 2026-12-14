import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getUser } from '@/lib/auth';
import { getCourse, getLesson } from '@/lib/content';
import { assessmentAccess, lessonAccess } from '@/lib/access';
import { q, q1, track } from '@/lib/db';

// Learner feedback: "Was this lesson useful?", the course rating after the certificate exam,
// and "Report a problem" on slides and questions. Comments are private (admin + KPI report only).

const comment = z.string().trim().max(2000).optional().transform((s) => (s ? s : null));

const Body = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('lesson'), course: z.string(), lesson: z.string(), useful: z.boolean(), comment }),
  z.object({ kind: z.literal('course'), course: z.string(), stars: z.number().int().min(1).max(5), recommend: z.boolean().nullable().optional(), comment }),
  z.object({
    kind: z.literal('problem'),
    course: z.string(),
    lesson: z.string().nullable().optional(),
    target: z.enum(['slide', 'question', 'exam_question']),
    ref: z.string().trim().min(1).max(40),
    category: z.enum(['wrong', 'confusing', 'typo', 'broken', 'other']),
    comment,
  }),
]);

const MAX_REPORTS_PER_DAY = 20;

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid feedback.' }, { status: 400 });
  const b = parsed.data;
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Please sign in to leave feedback.' }, { status: 401 });

  if (b.kind === 'lesson') {
    const found = getLesson(b.course, b.lesson);
    if (!found) return NextResponse.json({ error: 'not found' }, { status: 404 });
    if (!(await lessonAccess(found.course, found.lesson)).allowed) return NextResponse.json({ error: 'Lesson is locked.' }, { status: 402 });
    await q(
      `INSERT INTO lesson_feedback (user_id, course_slug, lesson_slug, useful, comment) VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (user_id, course_slug, lesson_slug) DO UPDATE
       SET useful = EXCLUDED.useful, comment = coalesce(EXCLUDED.comment, lesson_feedback.comment), updated_at = now()`,
      [user.id, b.course, b.lesson, b.useful, b.comment],
    );
    await track('lesson_feedback', { course: b.course, lesson: b.lesson, useful: b.useful, comment: !!b.comment }, user.id);
    return NextResponse.json({ ok: true });
  }

  if (b.kind === 'course') {
    const course = getCourse(b.course);
    if (!course?.assessment) return NextResponse.json({ error: 'not found' }, { status: 404 });
    if (!(await assessmentAccess(course)).allowed) return NextResponse.json({ error: 'Not available.' }, { status: 402 });
    const tried = await q1('SELECT 1 FROM assessment_attempts WHERE user_id = $1 AND course_slug = $2 LIMIT 1', [user.id, course.slug]);
    if (!tried) return NextResponse.json({ error: 'You can rate the course after taking the certificate exam.' }, { status: 409 });
    await q(
      `INSERT INTO course_ratings (user_id, course_slug, stars, would_recommend, comment) VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (user_id, course_slug) DO UPDATE
       SET stars = EXCLUDED.stars, would_recommend = EXCLUDED.would_recommend, comment = coalesce(EXCLUDED.comment, course_ratings.comment), updated_at = now()`,
      [user.id, course.slug, b.stars, b.recommend ?? null, b.comment],
    );
    await track('course_rated', { course: course.slug, stars: b.stars }, user.id);
    return NextResponse.json({ ok: true });
  }

  // Problem report
  const course = getCourse(b.course);
  if (!course) return NextResponse.json({ error: 'not found' }, { status: 404 });
  if (b.target === 'exam_question') {
    if (!course.assessment?.questions.some((x) => x.id === b.ref)) return NextResponse.json({ error: 'not found' }, { status: 404 });
  } else {
    const found = b.lesson ? getLesson(b.course, b.lesson) : undefined;
    if (!found) return NextResponse.json({ error: 'not found' }, { status: 404 });
    const ok = b.target === 'slide' ? Number(b.ref) >= 1 && Number(b.ref) <= found.lesson.slides.length : found.lesson.quiz.some((x) => x.id === b.ref);
    if (!ok) return NextResponse.json({ error: 'not found' }, { status: 404 });
  }
  const recent = await q1<{ n: number }>("SELECT count(*)::int AS n FROM problem_reports WHERE user_id = $1 AND created_at > now() - interval '24 hours'", [user.id]);
  if ((recent?.n ?? 0) >= MAX_REPORTS_PER_DAY) return NextResponse.json({ error: 'Thanks! You’ve sent a lot of reports today; we’ll get through them.' }, { status: 429 });
  await q('INSERT INTO problem_reports (user_id, course_slug, lesson_slug, target, target_ref, category, comment) VALUES ($1,$2,$3,$4,$5,$6,$7)', [
    user.id,
    course.slug,
    b.target === 'exam_question' ? null : b.lesson,
    b.target,
    b.ref,
    b.category,
    b.comment,
  ]);
  await track('problem_reported', { course: course.slug, lesson: b.lesson ?? null, target: b.target, category: b.category }, user.id);
  return NextResponse.json({ ok: true });
}
