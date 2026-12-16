'use client';
import { useState } from 'react';
import Link from 'next/link';
import ReportProblem from './ReportProblem';
import { useDraft } from './useDraft';
import { saveLocalProgress } from './localProgress';

export interface PQ {
  id: string;
  type: 'mcq' | 'multi' | 'numeric' | 'short';
  prompt: string;
  options?: string[];
  unit?: string;
}
interface Result {
  id: string;
  earned: number;
  max: number;
  correct: boolean;
  explanation: string;
  correctAnswer: string;
}
type Ans = number | number[] | string;

export function QuestionInput({ q, value, onChange, disabled }: { q: PQ; value: Ans | undefined; onChange: (v: Ans) => void; disabled?: boolean }) {
  if (q.type === 'mcq')
    return (
      <div role="group" aria-label={q.prompt} className="mt-3 space-y-2">
        {q.options!.map((o, i) => (
          <label key={i} className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm transition ${value === i ? 'border-brand bg-brand-soft/50' : 'border-canvas-line hover:border-ink/20'}`}>
            <input type="radio" name={q.id} checked={value === i} onChange={() => onChange(i)} disabled={disabled} className="mt-0.5 accent-brand" />
            <span>{o}</span>
          </label>
        ))}
      </div>
    );
  if (q.type === 'multi') {
    const arr = Array.isArray(value) ? value : [];
    return (
      <div role="group" aria-label={q.prompt} className="mt-3 space-y-2">
        <p className="text-xs font-medium text-ink-mute">Select all that apply</p>
        {q.options!.map((o, i) => (
          <label key={i} className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm transition ${arr.includes(i) ? 'border-brand bg-brand-soft/50' : 'border-canvas-line hover:border-ink/20'}`}>
            <input
              type="checkbox"
              checked={arr.includes(i)}
              onChange={() => onChange(arr.includes(i) ? arr.filter((x) => x !== i) : [...arr, i])}
              disabled={disabled}
              className="mt-0.5 accent-brand"
            />
            <span>{o}</span>
          </label>
        ))}
      </div>
    );
  }
  if (q.type === 'numeric')
    return (
      <div className="mt-3 flex items-center gap-2">
        <input className="input max-w-[200px]" inputMode="decimal" value={typeof value === 'string' ? value : ''} onChange={(e) => onChange(e.target.value)} disabled={disabled} aria-label={q.prompt} />
        {q.unit && <span className="text-sm text-ink-mute">{q.unit}</span>}
      </div>
    );
  return null;
}

interface QuizOutcome {
  results: Result[];
  percent: number;
  saved: boolean;
  completed: boolean;
  passPercent: number;
  courseDone?: number;
  courseTotal: number;
}

export default function QuizBlock({ owner, course, lesson, questions, nextHref, nextLabel, signedIn }: { owner: string; course: string; lesson: string; questions: PQ[]; nextHref: string; nextLabel: string; signedIn: boolean }) {
  const [answers, setAnswers, clearDraft] = useDraft<Record<string, Ans>>(`${owner}:quiz:${course}/${lesson}`, {});
  const [result, setResult] = useState<QuizOutcome | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const byId = Object.fromEntries((result?.results ?? []).map((r) => [r.id, r]));

  async function submit() {
    setBusy(true);
    setErr('');
    const res = await fetch('/api/quiz', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ course, lesson, answers }) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setBusy(false);
    if (!res?.ok) return setErr(data.error || 'Could not check your answers. Please try again.');
    setResult(data);
    if (data.completed) {
      clearDraft();
      if (!data.saved && !saveLocalProgress(course, lesson, data.percent)) {
        setErr('This browser blocked saving. Sign in and retake the quiz to save progress.');
      }
    }
  }

  /** Try again, keeping the answers that were already right. */
  function retry() {
    const keep = Object.fromEntries(Object.entries(answers).filter(([id]) => byId[id]?.correct));
    setResult(null);
    setAnswers(keep);
  }

  return (
    <div className="space-y-5">
      {questions.map((q, n) => {
        const r = byId[q.id];
        return (
          <div key={q.id} className={`card p-5 ${r ? (r.correct ? 'border-mint/50' : 'border-red-300') : ''}`}>
            <div className="text-xs font-bold text-ink-mute">Question {n + 1}</div>
            <p className="mt-1 font-medium text-ink">{q.prompt}</p>
            <QuestionInput q={q} value={answers[q.id]} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} disabled={busy || !!result} />
            {r && (
              <div className={`mt-4 rounded-xl p-3 text-sm ${r.correct ? 'bg-mint-soft' : 'bg-red-50'}`}>
                <div className="font-semibold">{r.correct ? '✓ Correct' : `✗ Not quite. Answer: ${r.correctAnswer}`}</div>
                <p className="mt-1 text-ink-soft">{r.explanation}</p>
              </div>
            )}
            <div className="mt-3">
              <ReportProblem course={course} lesson={lesson} target="question" refId={q.id} signedIn={signedIn} label="Report a problem with this question" />
            </div>
          </div>
        );
      })}
      {err && <p role="alert" className="text-sm text-red-500">{err}</p>}
      {!result ? (
        <button onClick={submit} disabled={busy || Object.keys(answers).length === 0} className="btn-primary">
          {busy ? 'Checking…' : 'Check my answers'}
        </button>
      ) : result.completed ? (
        <div className="card animate-fadeup overflow-hidden border-mint" role="status">
          <div className="flex flex-wrap items-center gap-4 bg-mint-soft p-5">
            <div className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-mint text-2xl text-white">✓</div>
            <div className="flex-1">
              <div className="font-display text-xl font-extrabold">Lesson complete · {Math.round(result.percent)}%</div>
              <p className="text-sm text-ink-soft">
                {result.saved && result.courseDone != null
                  ? `${result.courseDone} of ${result.courseTotal} lessons done in this course.`
                  : err ? 'Progress was not saved.' : 'Saved on this device.'}
                {!result.saved && (
                  <>
                    {' '}
                    <Link href={`/login?next=${encodeURIComponent(nextHref)}`} className="font-semibold text-brand underline">{signedIn ? 'Sign in again' : 'Create a free account'}</Link> to keep your progress everywhere.
                  </>
                )}
              </p>
            </div>
          </div>
          {result.saved && result.courseDone != null && (
            <div className="h-1.5 bg-canvas-line">
              <div className="h-full bg-mint transition-all" style={{ width: `${Math.round((result.courseDone / result.courseTotal) * 100)}%` }} />
            </div>
          )}
          <div className="flex flex-wrap items-center justify-end gap-3 p-4">
            <button onClick={retry} className="btn-ghost">Retake</button>
            <Link href={nextHref} className="btn-primary">{nextLabel} →</Link>
          </div>
        </div>
      ) : (
        <div className="card flex flex-wrap items-center gap-4 p-5" role="status">
          <div className="font-display text-3xl font-extrabold">{Math.round(result.percent)}%</div>
          <div className="flex-1 text-sm text-ink-soft">
            Almost. Score {result.passPercent}% or more to complete this lesson. Read the explanations above, then try again. Your correct answers are kept.
          </div>
          <button onClick={retry} className="btn-primary">Try again</button>
          <Link href={nextHref} className="text-sm font-semibold text-ink-mute underline hover:text-ink">Skip for now</Link>
        </div>
      )}
    </div>
  );
}
