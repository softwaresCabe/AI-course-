'use client';
import { useState } from 'react';

export default function WaitlistForm({ courseSlug, signedInEmail }: { courseSlug: string; signedInEmail?: string | null }) {
  const [email, setEmail] = useState(signedInEmail || '');
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [err, setErr] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('busy');
    setErr('');
    const res = await fetch('/api/waitlist', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, courseSlug }) }).catch(() => null);
    if (res?.ok) return setState('done');
    setState('idle');
    if (!res) return setErr('We couldn’t reach the server. Check your connection and try again.');
    setErr((await res.json().catch(() => ({}))).error || 'Something went wrong. Please try again.');
  }
  if (state === 'done') return <p role="status" className="rounded-xl bg-mint-soft p-4 text-sm font-medium text-ink">✓ You’re on the list. We’ll email you the day it launches, with a founding-member discount.</p>;
  // Keep the error outside the input/button row, or it squeezes the email box (see EmailStart).
  return (
    <form onSubmit={submit}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id="waitlist-email" type="email" required value={email} onChange={(e) => { setEmail(e.target.value); setErr(''); }} placeholder="you@work.com" className="input min-w-0 flex-1" aria-label="Email" />
        <button disabled={state === 'busy'} className="btn-primary flex-none">{state === 'busy' ? 'Joining…' : 'Join the waitlist'}</button>
      </div>
      {err && <p role="alert" className="mt-2 text-left text-sm text-red-500">{err}</p>}
    </form>
  );
}
