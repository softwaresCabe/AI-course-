'use client';
import { useState } from 'react';
import Link from 'next/link';
import { AiText } from './ai-text';
import { streamText } from './streamText';
import { EXERCISE_LIMIT } from '@/lib/learning';
import { useDraft } from './useDraft';

export default function ExerciseBlock({
  course,
  lesson,
  title,
  instructionsHtml,
  template,
  criteria,
  owner,
  signedIn,
  teacherName,
}: {
  course: string;
  lesson: string;
  title: string;
  instructionsHtml: React.ReactNode;
  template?: string;
  criteria: string[];
  owner: string;
  signedIn: boolean;
  teacherName: string;
}) {
  const [copyStatus, setCopyStatus] = useState('Copy');
  const [attempt, setAttempt] = useDraft(`${owner}:exercise:${course}/${lesson}`, '');
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function getFeedback() {
    setBusy(true);
    setErr('');
    setFeedback('');
    try {
      await streamText('/api/exercise-feedback', { course, lesson, attempt }, setFeedback);
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(false);
  }

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-canvas-line bg-spark-soft/60 px-6 py-4">
        <div className="eyebrow !text-ink">Your turn · 5–10 min</div>
        <h3 className="mt-1 font-display text-xl font-bold">{title}</h3>
      </div>
      <div className="space-y-5 p-6">
        {instructionsHtml}
        {template && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-ink-mute">Template</span>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(template);
                    setCopyStatus('Copied ✓');
                  } catch {
                    setCopyStatus('Select and copy the text below');
                  }
                  setTimeout(() => setCopyStatus('Copy'), 3000);
                }}
                aria-live="polite"
                className="min-h-9 px-2 text-xs font-semibold text-brand"
              >
                {copyStatus}
              </button>
            </div>
            <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-[#14162B] p-4 font-mono text-[13px] leading-relaxed text-[#E7E9FF]">{template}</pre>
          </div>
        )}
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-ink-mute">You’ve nailed it when…</div>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-soft">
            {criteria.map((c) => (
              <li key={c} className="flex gap-2">
                <span className="text-mint">○</span>
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-dashed border-canvas-line p-4">
          <div className="text-sm font-semibold">Get feedback from {teacherName}, your AI coach</div>
          {signedIn ? (
            <>
              <textarea
                aria-label="Work for your AI coach"
                disabled={busy}
                value={attempt}
                onChange={(e) => setAttempt(e.target.value)}
                rows={6}
                placeholder="Paste what you made: your prompt, the AI’s output, your code…"
                className="input mt-3 font-mono text-[13px]"
              />
              <p className={attempt.length > EXERCISE_LIMIT ? 'text-red-600' : 'text-sm text-ink-mute'}>
                {attempt.length.toLocaleString('en-US')} / 12,000 characters · Minimum 20
                {attempt.length > EXERCISE_LIMIT && ' — shorten your work before submitting.'}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button onClick={getFeedback} disabled={busy || attempt.length > EXERCISE_LIMIT || attempt.trim().length < 20} className="btn-primary !py-2">
                  {busy ? 'Reviewing…' : 'Review my work'}
                </button>
                <span className="text-xs text-ink-mute">Don’t paste confidential data.</span>
              </div>
              {err && <p role="alert" className="mt-3 text-sm text-red-500">{err}</p>}
              {feedback && <AiText text={feedback} className="mt-4 rounded-xl bg-canvas p-4" />}
            </>
          ) : (
            <p className="mt-2 text-sm text-ink-soft">
              <Link href={`/login?next=/learn/${course}/${lesson}`} className="font-semibold text-brand underline">Sign in free</Link> to get instant AI feedback on your work.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
