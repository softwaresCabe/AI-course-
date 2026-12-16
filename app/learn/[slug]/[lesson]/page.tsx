import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLesson, hasNarrationAudio, publicQuestion } from '@/lib/content';
import { lessonAccess } from '@/lib/access';
import { q, track } from '@/lib/db';
import { pricing } from '@/lib/brand';
import TeacherPlayer from '@/components/TeacherPlayer';
import Markdown from '@/components/Markdown';
import QuizBlock, { type PQ } from '@/components/QuizBlock';
import ExerciseBlock from '@/components/ExerciseBlock';
import TutorChat from '@/components/TutorChat';
import TeacherAvatar from '@/components/TeacherAvatar';
import EmailStart from '@/components/EmailStart';
import LessonFeedback from '@/components/LessonFeedback';

type Params = { params: Promise<{ slug: string; lesson: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug, lesson } = await params;
  const f = getLesson(slug, lesson);
  if (!f) return {};
  const open = f.course.free || f.lesson.free;
  return {
    title: `${f.lesson.title} | ${f.course.title}`,
    description: f.lesson.summary,
    alternates: { canonical: `/learn/${slug}/${lesson}` },
    robots: open ? undefined : { index: false },
  };
}

export default async function LessonPage({ params }: Params) {
  const { slug, lesson: lessonSlug } = await params;
  const found = getLesson(slug, lessonSlug);
  if (!found || found.course.status !== 'live') notFound();
  const { course, lesson, index, next } = found;
  const { user, pro, allowed } = await lessonAccess(course, lesson);
  const done = user
    ? new Set((await q<{ lesson_slug: string }>('SELECT lesson_slug FROM lesson_progress WHERE user_id = $1 AND course_slug = $2', [user.id, course.slug])).map((r) => r.lesson_slug))
    : new Set<string>();
  const vote = user && allowed
    ? (await q<{ useful: boolean }>('SELECT useful FROM lesson_feedback WHERE user_id = $1 AND course_slug = $2 AND lesson_slug = $3', [user.id, course.slug, lesson.slug]))[0]
    : undefined;
  if (allowed) await track('lesson_view', { course: course.slug, lesson: lesson.slug }, user?.id);
  if (allowed && user)
    await q(
      `INSERT INTO lesson_visits (user_id, course_slug, lesson_slug) VALUES ($1,$2,$3)
       ON CONFLICT (user_id, course_slug, lesson_slug) DO UPDATE SET last_seen_at = now()`,
      [user.id, course.slug, lesson.slug],
    );
  else if (!allowed) await track('paywall_view', { course: course.slug, lesson: lesson.slug }, user?.id);
  const nextLabel = next ? `Next: ${next.title}` : course.assessment ? 'Take the certificate exam 🎓' : 'Back to course';
  const doneCount = course.lessons.filter((l) => done.has(l.slug)).length;
  const outline = (
    <ol className="space-y-1">
      {course.lessons.map((l, i) => {
        const active = l.slug === lesson.slug;
        return (
          <li key={l.slug}>
            <Link href={`/learn/${course.slug}/${l.slug}`} aria-current={active ? 'page' : undefined} className={`flex items-start gap-3 rounded-xl px-3 py-2 text-sm ${active ? 'bg-white font-semibold text-ink shadow-card' : 'text-ink-soft hover:bg-white/60'}`}>
              <span className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-md text-[11px] font-bold ${done.has(l.slug) ? 'bg-mint text-white' : 'bg-canvas-line text-ink-mute'}`}>
                {done.has(l.slug) ? '✓' : i + 1}
              </span>
              <span className="leading-snug">
                {l.title}
                {!(course.free || l.free || pro) && <span className="ml-1 text-xs">🔒</span>}
              </span>
            </Link>
          </li>
        );
      })}
      {course.assessment && (
        <li>
          <Link href={`/learn/${course.slug}/assessment`} className="flex gap-3 rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-white/60">
            <span className="flex h-5 w-5 items-center justify-center">🎓</span> Certificate exam
          </Link>
        </li>
      )}
    </ol>
  );
  const nextHref = next ? `/learn/${course.slug}/${next.slug}` : course.assessment ? `/learn/${course.slug}/assessment` : `/courses/${course.slug}`;

  return (
    <div className="container-x grid gap-10 py-8 lg:grid-cols-[260px_1fr]">
      {/* Sidebar */}
      <aside className="no-print hidden lg:block">
        <div className="sticky top-24">
          <Link href={`/courses/${course.slug}`} className="text-xs font-semibold text-ink-mute hover:text-ink">← {course.title}</Link>
          <div className="mt-4">{outline}</div>
        </div>
      </aside>

      <article className="min-w-0">
        <details className="no-print card mb-6 lg:hidden">
          <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm font-semibold">
            <span className="min-w-0 truncate">{course.title}</span>
            <span className="flex-none text-xs font-medium text-ink-mute">{doneCount}/{course.lessons.length} done · Lessons ▾</span>
          </summary>
          <div className="border-t border-canvas-line p-2">{outline}</div>
        </details>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-mute">
          <span>Lesson {index + 1} of {course.lessons.length}</span>
          <span>·</span>
          <span>{lesson.minutes} min</span>
          {(course.free || lesson.free) && <span className="chip !py-0.5 !text-mint">Free</span>}
        </div>
        <h1 className="h-display mt-2 text-3xl leading-tight sm:text-4xl">{lesson.title}</h1>
        <p className="mt-2 text-lg text-ink-soft">{lesson.summary}</p>

        {!allowed ? (
          <div className="mt-8 overflow-hidden rounded-3xl border border-canvas-line bg-white">
            <div className="flex items-center gap-4 bg-ink p-6 text-white">
              <TeacherAvatar name={course.teacher.name} color={course.teacher.color} size={64} />
              <div>
                <div className="font-display text-xl font-bold">This lesson is part of Pro</div>
                <p className="text-sm text-white/70">{course.teacher.name} is ready when you are. Unlock every lesson, exercise and certificate.</p>
              </div>
            </div>
            <div className="grid gap-6 p-6 sm:grid-cols-2">
              <ul className="space-y-2 text-sm text-ink-soft">
                <li>✓ All courses in both tracks, plus new ones monthly</li>
                <li>✓ AI tutor and coach feedback in every lesson</li>
                <li>✓ Verified certificates + LinkedIn add</li>
                <li>✓ {pricing.guaranteeDays}-day money-back guarantee</li>
              </ul>
              <div className="flex flex-col justify-center gap-3">
                <Link href="/pricing" className="btn-primary">Unlock with Pro: ${(pricing.pro.annual / 12).toFixed(2)}/mo</Link>
                <Link href={`/learn/${course.slug}/${course.lessons[0].slug}`} className="btn-ghost">Try the free lesson first</Link>
                {!user && <p className="text-center text-xs text-ink-mute">Already Pro? <Link className="underline" href={`/login?next=/learn/${course.slug}/${lesson.slug}`}>Sign in</Link></p>}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-8">
              <TeacherPlayer courseSlug={course.slug} lessonSlug={lesson.slug} teacher={course.teacher} slides={lesson.slides} hasAudio={hasNarrationAudio(course.slug, lesson.slug)} signedIn={!!user} nextSectionId="practice" />
            </div>

            <div className="mt-12">
              <div className="eyebrow">Read the lesson</div>
              <Markdown source={lesson.body ?? ''} className="mt-4" />
            </div>

            <div id="practice" className="mt-12 scroll-mt-24">
              <ExerciseBlock key={`${user?.id}:${course.slug}:${lesson.slug}`} owner={user?.id ?? 'guest'}
                course={course.slug}
                lesson={lesson.slug}
                title={lesson.exercise.title}
                instructionsHtml={<Markdown source={lesson.exercise.instructions} />}
                template={lesson.exercise.template}
                criteria={lesson.exercise.successCriteria}
                signedIn={!!user}
                teacherName={course.teacher.name}
              />
            </div>

            <div id="check" className="mt-12 scroll-mt-24">
              <div className="eyebrow">Quick check</div>
              <h2 className="mt-1 font-display text-2xl font-bold">Lock it in</h2>
              <p className="mt-2 text-sm text-ink-soft">Pass this check to mark the lesson complete. You can move ahead and come back anytime.</p>
              <div className="mt-5">
                <QuizBlock key={`${user?.id}:${course.slug}:${lesson.slug}`} owner={user?.id ?? 'guest'} course={course.slug} lesson={lesson.slug} questions={lesson.quiz.map(publicQuestion) as PQ[]} nextHref={nextHref} nextLabel={nextLabel} signedIn={!!user} />
              </div>
            </div>

            <div className="mt-8">
              <LessonFeedback course={course.slug} lesson={lesson.slug} signedIn={!!user} initial={vote ? vote.useful : null} />
            </div>

            {!user && (
              <div className="card mt-12 p-6">
                <div className="font-display text-lg font-bold">Save your progress and unlock the AI coach</div>
                <p className="mt-1 text-sm text-ink-soft">Free account, no password. Just your email.</p>
                <div className="mt-4 max-w-lg">
                  <EmailStart next={`/learn/${course.slug}/${lesson.slug}`} cta="Create free account" />
                </div>
              </div>
            )}

            <div className="mt-12 flex flex-wrap justify-between gap-3 border-t border-canvas-line pt-6">
              {index > 0 ? (
                <Link href={`/learn/${course.slug}/${course.lessons[index - 1].slug}`} className="btn-ghost">← Previous</Link>
              ) : (
                <span />
              )}
              <Link href={nextHref} className="btn-ghost">
                {nextLabel} →
              </Link>
            </div>
            <TutorChat
              course={course.slug}
              lesson={lesson.slug}
              teacher={course.teacher}
              signedIn={!!user}
              suggestions={[`Can you give me an example of this for my job?`, `What's the most common mistake people make here?`, `Help me get started on the exercise`]}
            />
          </>
        )}
      </article>
    </div>
  );
}
