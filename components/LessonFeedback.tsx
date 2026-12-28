'use client';
import { useState } from 'react';
import Link from 'next/link';

// One-tap "Was this lesson useful?" with an optional private comment.
export default function LessonFeedback({ course, lesson, signedIn, initial }: { course: string; lesson: string; signedIn: boolean; initial: boolean | null }) {
  const [useful, setUseful] = useState<boolean | null>(initial);
  const [comment, setComment] = useState('');
  const [stage, setStage] = useState<'vote' | 'comment' | 'done'>(initial === null ? 'vote' : 'done');
  const [err, setErr] = useState('');

  async function send(v: boolean, text?: string) {
    setErr('');
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind: 'lesson', course, lesson, useful: v, comment: text || undefined }),
    }).catch(() => null);
    if (!res) {
      setErr('We couldn’t reach the server. Check your connection and try again.');
      return false;
    }
    if (!res.ok) {
      setErr((await res.json().catch(() => ({}))).error || 'Could not save your feedback.');
      return false;
    }
    return true;
  }

  async function vote(v: boolean) {
    setUseful(v);
    if (await send(v)) setStage('comment');
  }

  if (!signedIn)
    return (
      <div className="card flex flex-wrap items-center justify-between gap-3 p-5" data-testid="lesson-feedback">
        <span className="font-semibold">Was this lesson useful?</span>
        <Link href={`/login?next=/learn/${course}/${lesson}`} className="text-sm font-semibold text-brand underline">Sign in to tell us</Link>
      </div>
    );

  return (
    <div className="card p-5" data-testid="lesson-feedback">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-semibold">Was this lesson useful?</span>
        <div className="flex gap-2">
          {[true, false].map((v) => (
            <button
              key={String(v)}
              onClick={() => vote(v)}
              aria-pressed={useful === v}
              className={`rounded-xl border px-4 py-1.5 text-sm font-semibold transition ${useful === v ? 'border-brand bg-brand-soft/60 text-ink' : 'border-canvas-line text-ink-soft hover:border-ink/20'}`}
            >
              {v ? '👍 Yes' : '👎 Not really'}
            </button>
          ))}
        </div>
        {stage === 'done' && <span className="text-sm text-ink-mute">Thanks for the feedback.</span>}
      </div>
      {stage === 'comment' && (
        <form
          className="mt-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (useful !== null && comment.trim() && (await send(useful, comment.trim()))) setStage('done');
          }}
        >
          <label htmlFor="lesson-comment" className="text-sm text-ink-soft">
            {useful ? 'Thanks! Anything we could make even better? (optional)' : 'Sorry about that. What was unclear or missing? (optional)'}
          </label>
          <textarea id="lesson-comment" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={2000} rows={3} className="input mt-2" />
          <p className="mt-1 text-xs text-ink-mute">Only the Wrenstep team sees this. It is never shown publicly.</p>
          <div className="mt-3 flex gap-2">
            <button type="submit" disabled={!comment.trim()} className="btn-primary !py-2 text-sm">Send</button>
            <button type="button" onClick={() => setStage('done')} className="btn-ghost !py-2 text-sm">Skip</button>
          </div>
        </form>
      )}
      {err && <p role="alert" className="mt-2 text-sm text-red-500">{err}</p>}
    </div>
  );
}
