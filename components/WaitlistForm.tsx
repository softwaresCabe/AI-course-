'use client';
import { useState } from 'react';

export default function WaitlistForm({ courseSlug, signedInEmail }: { courseSlug: string; signedInEmail?: string | null }) {
  const [email, setEmail] = useState(signedInEmail || '');
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/waitlist', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, courseSlug }) });
    if (res.ok) setDone(true);
    else setErr((await res.json().catch(() => ({}))).error || 'Something went wrong.');
  }
  if (done) return <p className="rounded-xl bg-mint-soft p-4 text-sm font-medium text-ink">✓ You’re on the list. We’ll email you the day it launches, with a founding-member discount.</p>;
  return (
    <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@work.com" className="input flex-1" aria-label="Email" />
      <button className="btn-primary">Join the waitlist</button>
      {err && <p className="text-sm text-red-500">{err}</p>}
    </form>
  );
}
