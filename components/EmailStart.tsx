'use client';
import { useState } from 'react';

/** Email-only sign-in / sign-up (magic link). */
export default function EmailStart({ next = '/dashboard', cta = 'Email me a sign-in link', dark = false }: { next?: string; cta?: string; dark?: boolean }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [devLink, setDevLink] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('sending');
    const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, next }) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (!res?.ok) {
      setState('error');
      setMsg(data.error || 'Something went wrong. Try again.');
      return;
    }
    setDevLink(data.devLink ?? null);
    setState('sent');
  }

  if (state === 'sent')
    return (
      <div className={`rounded-2xl p-5 text-left ${dark ? 'bg-white/10 text-white' : 'card'}`} role="status">
        <div className="font-semibold">📬 Check your inbox</div>
        <p className={`mt-1 text-sm ${dark ? 'text-white/75' : 'text-ink-soft'}`}>
          We sent a sign-in link to <b>{email}</b>. It works once and expires in 30 minutes.
        </p>
        {devLink && (
          <a href={devLink} className="mt-3 inline-block text-sm font-semibold text-brand underline">
            Dev mode: click here to sign in
          </a>
        )}
      </div>
    );

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
      <label htmlFor="email-start" className="sr-only">Email</label>
      <input
        id="email-start"
        type="email"
        required
        autoComplete="email"
        placeholder="you@work.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={`input flex-1 ${dark ? '!border-white/20 !bg-white/10 !text-white placeholder:!text-white/50' : ''}`}
      />
      <button className="btn-primary whitespace-nowrap" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : cta}
      </button>
      {state === 'error' && <p className="text-sm text-red-500 sm:basis-full">{msg}</p>}
    </form>
  );
}
