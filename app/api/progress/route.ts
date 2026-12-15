import { NextResponse } from 'next/server';
import { getUser, hasPro } from '@/lib/auth';
import { getLesson } from '@/lib/content';
import { isOpenLesson } from '@/lib/access';
import { q, track } from '@/lib/db';
import { LESSON_PASS_PERCENT } from '@/lib/learning';

/**
 * Moves lessons a learner completed while signed out (kept in their browser) into their account.
 * Only self-reported progress for lessons they could open; certificates still need the graded exam.
 */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { items?: Record<string, unknown> };
  const pro = await hasPro(user);
  let imported = 0;
  for (const [key, raw] of Object.entries(body.items ?? {}).slice(0, 200)) {
    const [c, l] = key.split('/');
    const score = Number(raw);
    const found = c && l ? getLesson(c, l) : undefined;
    if (!found || found.course.status !== 'live' || !Number.isFinite(score) || score < LESSON_PASS_PERCENT || score > 100) continue;
    if (!(isOpenLesson(found.course, found.lesson) || pro)) continue;
    await q(
      `INSERT INTO lesson_progress (user_id, course_slug, lesson_slug, quiz_score) VALUES ($1,$2,$3,$4)
       ON CONFLICT (user_id, course_slug, lesson_slug) DO UPDATE SET quiz_score = GREATEST(lesson_progress.quiz_score, EXCLUDED.quiz_score)`,
      [user.id, c, l, score],
    );
    await q(
      `INSERT INTO lesson_visits (user_id, course_slug, lesson_slug) VALUES ($1,$2,$3)
       ON CONFLICT (user_id, course_slug, lesson_slug) DO UPDATE SET last_seen_at = now()`,
      [user.id, c, l],
    );
    imported++;
  }
  if (imported) await track('progress_imported', { lessons: imported }, user.id);
  return NextResponse.json({ imported });
}
