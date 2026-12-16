'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { QuestionInput, type PQ } from './QuizBlock';
import ReportProblem from './ReportProblem';
import CourseRating from './CourseRating';
import { PROJECT_LIMIT } from '@/lib/learning';
import { useDraft } from './useDraft';

type Ans = number | number[] | string;
interface Outcome {
  attemptsRemaining: number;
  passed: boolean;
  percent: number;
  passPercent: number;
  objective: { earned: number; max: number };
  project: { earned: number; max: number; feedback: string; criteria: { criterion: string; score: number; comment: string }[] };
  certificateId?: string;
  wrong: { prompt: string; correctAnswer?: string; explanation?: string }[];
}

export default function AssessmentRunner({
  course,
  courseTitle,
  questions,
  project,
  owner,
  defaultName,
  rated = false,
}: {
  course: string;
  courseTitle: string;
  questions: PQ[];
  project: { prompt: string; rubric: string[] };
  owner: string;
  defaultName: string;
  rated?: boolean;
}) {
  // Drafts survive a refresh or an accidental Back, so a long project answer is never lost.
  const [answers, setAnswers, clearAnswers] = useDraft<Record<string, Ans>>(`${owner}:exam:${course}:answers`, {});
  const [submission, setSubmission, clearSubmission] = useDraft(`${owner}:exam:${course}:project`, '');
  const [name, setName, clearName] = useDraft(`${owner}:exam:${course}:name`, defaultName);
  const [request, setRequest] = useDraft(`${owner}:exam:${course}:request`, '');
  const overLimit = submission.length > PROJECT_LIMIT;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [out, setOut] = useState<Outcome | null>(null);
  const [order, setOrder] = useState(questions);
  const answered = questions.filter((q) => answers[q.id] !== undefined && String(answers[q.id]).trim() !== '').length;
  const dirty = !out && (answered > 0 || submission.trim().length > 0);

  // Warn before closing the tab or reloading mid-exam (drafts are saved anyway, this is a second guard).
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  async function submit() {
    if (answered < questions.length && !confirm(`You've answered ${answered} of ${questions.length} questions. Submit anyway?`)) return;
    setBusy(true);
    setErr('');
    try {
      const requestId = request || crypto.randomUUID();
      setRequest(requestId);
      const res = await fetch('/api/assessment', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ course, answers, project: submission, name, requestId }),
        signal: AbortSignal.timeout(75000),
      });
      const data = await res.json();
      if (!res.ok) {
        const retry = data.retryAt ? ' Try again after ' + new Date(data.retryAt).toLocaleString() + '.' : '';
        return setErr((data.error || 'Could not grade your exam.') + retry);
      }
      if (typeof data.passed !== 'boolean') throw new Error('Invalid response');
      setOut(data);
      setRequest('');
      if (data.passed) {
        clearAnswers();
        clearSubmission();
        clearName();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErr('We couldn’t confirm your result. Retry without changing your work to check the same attempt.');
    } finally {
      setBusy(false);
    }
  }

  if (out)
    return (
      <div className="space-y-6">
        <div className={`card p-8 text-center ${out.passed ? 'border-mint' : ''}`}>
          <div className="text-5xl">{out.passed ? '🎉' : '💪'}</div>
          <div className="mt-3 font-display text-4xl font-extrabold">{Math.round(out.percent)}%</div>
          <p className="mt-2 text-ink-soft">
            {out.passed ? 'You passed! Your certificate is ready.' : `You need ${out.passPercent}% overall and at least half the project points. Review the feedback, then try again.`}
          </p>
          {out.passed && out.certificateId && (
            <Link href={`/certificates/${out.certificateId}`} className="btn-primary mt-6">View & share your certificate →</Link>
          )}
          {!out.passed && <p>{out.attemptsRemaining} attempts remaining in the current 24-hour window.</p>}
          {!out.passed && <button onClick={() => {
            setOrder(previous => [...previous.slice(1), previous[0]]);
            setOut(null);
          }} className="btn-ghost mt-6">Try again</button>}
        </div>
        {!rated && <CourseRating course={course} courseTitle={courseTitle} />}
        <div className="card p-6">
          <h3 className="font-display text-lg font-bold">Project feedback · {out.project.earned}/{out.project.max}</h3>
          <p className="mt-2 text-sm text-ink-soft">{out.project.feedback}</p>
          <ul className="mt-4 space-y-2 text-sm">
            {out.project.criteria.map((c, i) => (
              <li key={i} className="flex gap-2">
                <span>{c.score >= 1 ? '✅' : c.score > 0 ? '🟡' : '❌'}</span>
                <span><b>{c.criterion}</b> {c.comment}</span>
              </li>
            ))}
          </ul>
        </div>
        {out.wrong.length > 0 && (
          <div className="card p-6">
            <h3 className="font-display text-lg font-bold">Questions to review · {out.objective.earned}/{out.objective.max}</h3>
            {!out.passed && <Link href={`/courses/${course}`} className="text-sm underline">Review course lessons before retrying</Link>}
            <ul className="mt-4 space-y-4 text-sm">
              {out.wrong.map((w, i) => (
                <li key={i}>
                  <div className="font-medium">{w.prompt}</div>
                  {w.correctAnswer && <div className="mt-1 text-ink-soft">Answer: {w.correctAnswer}. {w.explanation}</div>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );

  return (
    <div className="space-y-5">
      {order.map((q, n) => (
        <div key={q.id} className="card p-5">
          <div className="text-xs font-bold text-ink-mute">Question {n + 1} of {questions.length}</div>
          <p className="mt-1 font-medium">{q.prompt}</p>
          <QuestionInput disabled={busy} q={q} value={answers[q.id]} onChange={(v) => {
            setRequest('');
            setAnswers((a) => ({ ...a, [q.id]: v }));
          }} />
          <div className="mt-3">
            <ReportProblem course={course} lesson={null} target="exam_question" refId={q.id} signedIn label="Report a problem with this question" />
          </div>
        </div>
      ))}
      <div className="card p-6">
        <div className="eyebrow">Practical project</div>
        <p className="mt-2 whitespace-pre-line font-medium leading-relaxed">{project.prompt}</p>
        <details className="mt-3 text-sm text-ink-soft">
          <summary className="cursor-pointer font-semibold text-ink">How it’s graded</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {project.rubric.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </details>
        <textarea disabled={busy} aria-label="Practical project" aria-describedby="project-length" value={submission} onChange={(e) => { setRequest(''); setSubmission(e.target.value); }} rows={12} className="input mt-4 font-mono text-[13px]" placeholder="Paste your work here…" />
        <p id="project-length" className={overLimit ? 'text-red-600' : 'text-ink-mute'}>
          {submission.length.toLocaleString('en-US')} / 15,000 characters · Minimum 40
          {overLimit && ' — shorten your project before submitting.'}
        </p>
      </div>
      <div className="card p-6">
        <label className="text-sm font-semibold" htmlFor="certname">Name on your certificate</label>
        <input id="certname" disabled={busy} maxLength={80} value={name} onChange={(e) => { setRequest(''); setName(e.target.value); }} className="input mt-2 max-w-md" placeholder="Your full name" />
        <p className="mt-2 text-xs text-ink-mute">This browser keeps drafts when storage is available. Signing out clears them. By submitting you confirm this is your own work. See the certificate policy.</p>
        {err && <p role="alert" className="mt-3 text-sm text-red-500">{err}</p>}
        <button onClick={submit} disabled={busy || overLimit || submission.trim().length < 40 || name.trim().length < 2} className="btn-primary mt-4">
          {busy ? 'Grading… (about 20 seconds)' : 'Submit for grading'}
        </button>
      </div>
    </div>
  );
}
