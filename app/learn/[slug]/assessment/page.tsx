import { randomInt } from 'node:crypto';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getCourse, publicQuestion } from '@/lib/content';
import { assessmentAccess } from '@/lib/access';
import { q } from '@/lib/db';
import AssessmentRunner from '@/components/AssessmentRunner';
import type { PQ } from '@/components/QuizBlock';

export const metadata: Metadata = { title: 'Certificate exam', robots: { index: false } };

export default async function Assessment({ params }: { params: Promise<{ slug: string }> }) {
  const course = getCourse((await params).slug);
  if (!course || course.status !== 'live' || !course.assessment) notFound();
  const { user, allowed } = await assessmentAccess(course);
  if (!user) redirect(`/login?next=/learn/${course.slug}/assessment`);
  const cert = (await q<{ id: string }>('SELECT id FROM certificates WHERE user_id = $1 AND course_slug = $2 AND revoked_at IS NULL', [user.id, course.slug]))[0];
  const rated = (await q('SELECT 1 FROM course_ratings WHERE user_id = $1 AND course_slug = $2', [user.id, course.slug])).length > 0;
  const a = course.assessment;
  // Keep stable question IDs so drafts and server grading survive a new order.
  const questions = a.questions.map(publicQuestion);
  for (let i = questions.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [questions[i], questions[j]] = [questions[j], questions[i]];
  }
  return (
    <div className="container-x max-w-3xl py-12">
      <Link href={`/courses/${course.slug}`} className="text-sm font-semibold text-ink-mute hover:text-ink">← {course.title}</Link>
      <h1 className="h-display mt-3 text-3xl sm:text-4xl">Certificate exam</h1>
      <p className="mt-2 text-ink-soft">
        {a.questions.length} scenario questions + 1 practical project. Pass mark: {a.passPercent}% overall and at least half the project points. Up to 3 attempts in any 24 hours.
      </p>
      {cert && (
        <p className="mt-4 rounded-xl bg-mint-soft p-3 text-sm">
          You already hold this certificate: <Link className="font-semibold underline" href={`/certificates/${cert.id}`}>{cert.id}</Link>. Retaking can raise your recorded score.
        </p>
      )}
      <div className="mt-8">
        {allowed ? (
          <AssessmentRunner key={user.id + course.slug} owner={user.id}
            course={course.slug}
            courseTitle={course.title}
            rated={rated}
            questions={questions as PQ[]}
            project={{ prompt: a.project.prompt, rubric: a.project.rubric }}
            defaultName={user.name || ''}
          />
        ) : (
          <div className="card p-8 text-center">
            <div className="text-4xl">🎓</div>
            <h2 className="mt-3 font-display text-2xl font-bold">Certificates are included with Pro</h2>
            <p className="mt-2 text-ink-soft">Unlock this exam, every course, and the AI tutor. Or earn the free AI Quickstart certificate first.</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/pricing" className="btn-primary">See Pro</Link>
              <Link href="/courses/ai-quickstart" className="btn-ghost">Free certificate</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
