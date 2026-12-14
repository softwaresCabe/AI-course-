'use client';
import { useState } from 'react';
import Link from 'next/link';
import ReportProblem from './ReportProblem';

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
      <div className="mt-3 space-y-2">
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
      <div className="mt-3 space-y-2">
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
        <input className="input max-w-[200px]" inputMode="decimal" value={typeof value === 'string' ? value : ''} onChange={(e) => onChange(e.target.value)} disabled={disabled} aria-label="Your answer" />
        {q.unit && <span className="text-sm text-ink-mute">{q.unit}</span>}
      </div>
    );
  return null;
}

export default function QuizBlock({ course, lesson, questions, nextHref, signedIn }: { course: string; lesson: string; questions: PQ[]; nextHref: string; signedIn: boolean }) {
  const [answers, setAnswers] = useState<Record<string, Ans>>({});
  const [result, setResult] = useState<{ results: Result[]; percent: number; saved: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const byId = Object.fromEntries((result?.results ?? []).map((r) => [r.id, r]));

  async function submit() {
    setBusy(true);
    setErr('');
    const res = await fetch('/api/quiz', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ course, lesson, answers }) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setErr(data.error || 'Could not grade.');
    setResult(data);
  }

  return (
    <div className="space-y-5">
      {questions.map((q, n) => {
        const r = byId[q.id];
        return (
          <div key={q.id} className={`card p-5 ${r ? (r.correct ? 'border-mint/50' : 'border-red-300') : ''}`}>
            <div className="text-xs font-bold text-ink-mute">Question {n + 1}</div>
            <p className="mt-1 font-medium text-ink">{q.prompt}</p>
            <QuestionInput q={q} value={answers[q.id]} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} disabled={!!result} />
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
      {err && <p className="text-sm text-red-500">{err}</p>}
      {!result ? (
        <button onClick={submit} disabled={busy || Object.keys(answers).length === 0} className="btn-primary">
          {busy ? 'Checking…' : 'Check my answers'}
        </button>
      ) : (
        <div className="card flex flex-wrap items-center gap-4 p-5">
          <div className="font-display text-3xl font-extrabold">{Math.round(result.percent)}%</div>
          <div className="flex-1 text-sm text-ink-soft">
            {result.percent >= 80 ? 'Nice work. Lesson complete!' : 'Review the explanations above, then try again or move on.'}
            {!result.saved && !signedIn && (
              <>
                {' '}
                <Link href={`/login?next=/learn/${course}/${lesson}`} className="font-semibold text-brand underline">Sign in free</Link> to save your progress.
              </>
            )}
          </div>
          <button onClick={() => { setResult(null); setAnswers({}); }} className="btn-ghost">Retry</button>
          <Link href={nextHref} className="btn-primary">Continue →</Link>
        </div>
      )}
    </div>
  );
}
