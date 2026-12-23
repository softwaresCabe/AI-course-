'use client';
import { useState, type FormEvent } from 'react';

const CATEGORIES: [string, string][] = [
  ['wrong', 'Wrong or out of date'],
  ['confusing', 'Confusing'],
  ['typo', 'Typo or wording'],
  ['broken', 'Audio or display problem'],
  ['other', 'Something else'],
];

// "Report a problem" for one slide or question. Reports go to the private queue in /admin.
export default function ReportProblem({
  course,
  lesson,
  target,
  refId,
  signedIn,
  dark = false,
  label = 'Report a problem',
}: {
  course: string;
  lesson: string | null;
  target: 'slide' | 'question' | 'exam_question';
  refId: string;
  signedIn: boolean;
  dark?: boolean;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState('wrong');
  const [comment, setComment] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [err, setErr] = useState('');
  const link = dark ? 'text-white/55 hover:text-white/85' : 'text-ink-mute hover:text-ink';

  if (state === 'sent') return <span className={`text-xs ${dark ? 'text-white/70' : 'text-ink-mute'}`}>Thanks, we’ll look at it.</span>;
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className={`min-h-9 text-xs underline-offset-2 hover:underline ${link}`}>
        ⚑ {label}
      </button>
    );

  async function submit(e: FormEvent) {
    e.preventDefault();
    setState('busy');
    setErr('');
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind: 'problem', course, lesson, target, ref: refId, category, comment: comment.trim() || undefined }),
    }).catch(() => null);
    if (res?.ok) return setState('sent');
    setState('idle');
    if (!res) return setErr('We couldn’t reach the server. Check your connection and try again.');
    setErr((await res.json().catch(() => ({}))).error || 'Could not send the report.');
  }

  return (
    <form onSubmit={submit} className="mt-2 w-full max-w-md rounded-xl border border-canvas-line bg-white p-3 text-left text-sm text-ink shadow-card">
      {!signedIn ? (
        <p>
          Please <a className="font-semibold text-brand underline" href={`/login?next=${encodeURIComponent(lesson ? `/learn/${course}/${lesson}` : `/learn/${course}/assessment`)}`}>sign in</a> to report a problem.
        </p>
      ) : (
        <>
          <label className="font-semibold" htmlFor={`rp-${target}-${refId}`}>What’s wrong?</label>
          <select id={`rp-${target}-${refId}`} value={category} onChange={(e) => setCategory(e.target.value)} className="input mt-1 !py-1.5">
            {CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={2000} rows={2} className="input mt-2" placeholder="Details (optional)" aria-label="Details" />
          {err && <p role="alert" className="mt-1 text-red-500">{err}</p>}
        </>
      )}
      <div className="mt-2 flex gap-2">
        {signedIn && <button type="submit" disabled={state === 'busy'} className="btn-primary !px-3 !py-1.5 text-xs">{state === 'busy' ? 'Sending…' : 'Send report'}</button>}
        <button type="button" onClick={() => setOpen(false)} className="btn-ghost !px-3 !py-1.5 text-xs">Cancel</button>
      </div>
    </form>
  );
}
