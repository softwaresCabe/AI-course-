import { NextResponse } from 'next/server';
import { getCourse } from '@/lib/content';
import { assessmentAccess } from '@/lib/access';
import { gradeAll, type Answer } from '@/lib/grading';
import { aiConfigured, gradeProject } from '@/lib/ai';
import { q, q1, track } from '@/lib/db';
import { recordQuestionResults } from '@/lib/feedback';
import { issueCertificate, certificateUrl, linkedInAddUrl } from '@/lib/certificates';
import { certificateEmail, sendEmail } from '@/lib/email';

export const maxDuration = 60;

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { course?: string; answers?: Record<string, Answer>; project?: string; name?: string };
  const course = getCourse(String(body.course));
  if (!course?.assessment) return NextResponse.json({ error: 'not found' }, { status: 404 });
  const { user, allowed } = await assessmentAccess(course);
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  if (!allowed) return NextResponse.json({ error: 'Certificates for this course are included with Pro.' }, { status: 402 });
  const name = String(body.name || '').trim().replace(/\s+/g, ' ');
  const submission = String(body.project || '').trim().slice(0, 15000);
  if (name.length < 2 || name.length > 80) return NextResponse.json({ error: 'Please enter the name for your certificate.' }, { status: 400 });
  if (submission.length < 40) return NextResponse.json({ error: 'Please paste your project work.' }, { status: 400 });

  const recent = await q1<{ n: number }>("SELECT count(*)::int AS n FROM assessment_attempts WHERE user_id = $1 AND course_slug = $2 AND created_at > now() - interval '24 hours'", [user.id, course.slug]);
  if ((recent?.n ?? 0) >= 3) return NextResponse.json({ error: 'You’ve used 3 attempts in the last 24 hours. Review the lessons and try again tomorrow.' }, { status: 429 });

  const a = course.assessment;
  const objective = gradeAll(a.questions, body.answers || {});
  const projectMax = a.project.points ?? 10;
  let grade: { criteria: { criterion: string; score: number; comment: string }[]; overall_feedback: string; fraction: number };
  // If the quiz score is too low to pass even with full project marks, skip the (paid) AI grading.
  const bestPossible = ((objective.earned + projectMax) / (objective.max + projectMax)) * 100;
  if (bestPossible < a.passPercent) {
    grade = {
      criteria: a.project.rubric.map((r) => ({ criterion: r, score: 0, comment: 'Not graded this attempt.' })),
      overall_feedback: `Your multiple-choice score was too low to reach ${a.passPercent}% this time, so we didn't grade your project. Review the lessons for the questions you missed, then try again; your project will be graded on your next attempt.`,
      fraction: 0,
    };
  } else if (aiConfigured()) {
    try {
      grade = await gradeProject(course, a.project, submission, user.id);
    } catch (e) {
      console.error('[assessment] grading failed', e);
      return NextResponse.json({ error: 'Our grader is busy. Your attempt wasn’t counted; please try again in a minute.' }, { status: 503 });
    }
  } else if (process.env.NODE_ENV !== 'production') {
    grade = { criteria: a.project.rubric.map((r) => ({ criterion: r, score: 1, comment: '(dev mode: AI grading not configured)' })), overall_feedback: 'Dev mode: project auto-accepted because ANTHROPIC_API_KEY is not set.', fraction: 1 };
  } else {
    return NextResponse.json({ error: 'Project grading is temporarily unavailable.' }, { status: 503 });
  }

  const projectEarned = Math.round(grade.fraction * projectMax * 10) / 10;
  const earned = objective.earned + projectEarned;
  const max = objective.max + projectMax;
  const percent = Math.round((earned / max) * 1000) / 10;
  const passed = percent >= a.passPercent && grade.fraction >= 0.5;

  await q('INSERT INTO assessment_attempts (user_id, course_slug, score, passed, detail) VALUES ($1,$2,$3,$4,$5)', [
    user.id,
    course.slug,
    percent,
    passed,
    JSON.stringify({ objective: { earned: objective.earned, max: objective.max }, project: { fraction: grade.fraction, submission } }),
  ]);
  await recordQuestionResults(user.id, course.slug, null, a.questions, body.answers || {}, objective.results);
  await track(passed ? 'assessment_passed' : 'assessment_failed', { course: course.slug, percent }, user.id);

  let certificateId: string | undefined;
  if (passed) {
    if (!user.name) await q('UPDATE users SET name = $2 WHERE id = $1', [user.id, name]);
    const cert = await issueCertificate(user.id, course.slug, name, percent);
    certificateId = cert.id;
    await track('certificate_issued', { course: course.slug, id: cert.id }, user.id);
    await sendEmail(certificateEmail(user.email, name.split(' ')[0], course.title, certificateUrl(cert.id), linkedInAddUrl(cert, course.title)));
  }

  return NextResponse.json({
    passed,
    percent,
    passPercent: a.passPercent,
    objective: { earned: objective.earned, max: objective.max },
    project: { earned: projectEarned, max: projectMax, feedback: grade.overall_feedback, criteria: grade.criteria },
    certificateId,
    wrong: objective.results
      .filter((r) => !r.correct)
      .map((r) => ({ prompt: a.questions.find((x) => x.id === r.id)!.prompt, correctAnswer: r.correctAnswer, explanation: r.explanation })),
  });
}
