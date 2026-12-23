'use client';
import { useState, type FormEvent } from 'react';

// Course rating shown after a certificate exam attempt: 1-5 stars, would-recommend, one open question.
// Ratings and comments are private (admin only); nothing here is shown publicly.
export default function CourseRating({ course, courseTitle }: { course: string; courseTitle: string }) {
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [recommend, setRecommend] = useState<boolean | null>(null);
  const [comment, setComment] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [err, setErr] = useState('');

  if (state === 'sent')
    return (
      <div className="card p-6 text-center" data-testid="course-rating">
        <p className="font-semibold">Thank you! Your rating helps us improve {courseTitle}.</p>
      </div>
    );

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!stars) return;
    setState('busy');
    setErr('');
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind: 'course', course, stars, recommend, comment: comment.trim() || undefined }),
    }).catch(() => null);
    if (res?.ok) return setState('sent');
    setState('idle');
    if (!res) return setErr('We couldn’t reach the server. Check your connection and try again.');
    setErr((await res.json().catch(() => ({}))).error || 'Could not save your rating.');
  }

  return (
    <form onSubmit={submit} className="card p-6" data-testid="course-rating">
      <h3 className="font-display text-lg font-bold">How was {courseTitle}?</h3>
      <div className="mt-3 flex gap-1" role="radiogroup" aria-label="Rating out of 5" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={stars === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onClick={() => setStars(n)}
            onMouseEnter={() => setHover(n)}
            className={`text-3xl leading-none transition ${(hover || stars) >= n ? 'text-spark' : 'text-canvas-line'}`}
          >
            ★
          </button>
        ))}
      </div>
      <div className="mt-5">
        <p className="text-sm font-semibold">Would you recommend this course to a colleague?</p>
        <div className="mt-2 flex gap-2">
          {[true, false].map((v) => (
            <button
              key={String(v)}
              type="button"
              aria-pressed={recommend === v}
              onClick={() => setRecommend(v)}
              className={`rounded-xl border px-4 py-1.5 text-sm font-semibold ${recommend === v ? 'border-brand bg-brand-soft/60' : 'border-canvas-line text-ink-soft hover:border-ink/20'}`}
            >
              {v ? 'Yes' : 'No'}
            </button>
          ))}
        </div>
      </div>
      <label htmlFor="course-comment" className="mt-5 block text-sm font-semibold">What’s one thing we should improve? (optional)</label>
      <textarea id="course-comment" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={2000} rows={3} className="input mt-2" />
      <p className="mt-1 text-xs text-ink-mute">Only the Wrenstep team sees your rating and comment. We never publish them.</p>
      {err && <p role="alert" className="mt-2 text-sm text-red-500">{err}</p>}
      <button type="submit" disabled={!stars || state === 'busy'} className="btn-primary mt-4">{state === 'busy' ? 'Sending…' : 'Send rating'}</button>
    </form>
  );
}
