'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import * as Sentry from '@sentry/nextjs';

/** Shown when a page hits an unexpected error (for example a database or AI hiccup). */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);
  return (
    <div className="container-x max-w-lg py-24 text-center">
      <div className="text-5xl">🛠️</div>
      <h1 className="h-display mt-4 text-3xl">Something went wrong on our side</h1>
      <p className="mt-2 text-ink-soft">Your progress is safe. Try again in a moment. If it keeps happening, reply to any email from us and we’ll sort it out.</p>
      <div className="mt-8 flex justify-center gap-3">
        <button onClick={reset} className="btn-primary">Try again</button>
        <Link href="/dashboard" className="btn-ghost">My learning</Link>
      </div>
      {error.digest && <p className="mt-6 font-mono text-xs text-ink-mute">Reference: {error.digest}</p>}
    </div>
  );
}
