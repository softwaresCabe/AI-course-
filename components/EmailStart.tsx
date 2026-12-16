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
    let res: Response;
    try {
      res = await fetch('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, next }) });
    } catch {
      setState('error');
      setMsg('We couldn’t reach the server. Check your connection and try again.');
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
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

  // The error sits outside the input/button row: inside a flex row it took the full width
  // and squeezed the email box to nothing, so people couldn't fix a typo and retry.
  return (
    <form onSubmit={submit}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="email-start" className="sr-only">Email</label>
        <input
          id="email-start"
          type="email"
          required
          autoComplete="email"
          placeholder="you@work.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === 'error') setState('idle');
          }}
          aria-invalid={state === 'error' || undefined}
          aria-describedby={state === 'error' ? 'email-start-error' : undefined}
          className={`input min-w-0 flex-1 ${dark ? '!border-white/20 !bg-white/10 !text-white placeholder:!text-white/50' : ''}`}
        />
        <button className="btn-primary whitespace-nowrap" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending…' : cta}
        </button>
      </div>
      {state === 'error' && (
        <p id="email-start-error" role="alert" className={`mt-2 text-sm ${dark ? 'text-red-200' : 'text-red-600'}`}>
          {msg}
        </p>
      )}
    </form>
  );
}
