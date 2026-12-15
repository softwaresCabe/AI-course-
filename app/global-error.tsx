'use client';
import { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';

/** Last-resort error screen if the root layout itself fails. Plain styles: the app's CSS may not have loaded. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', textAlign: 'center', padding: '96px 24px', color: '#0F1222' }}>
        <h1 style={{ fontSize: 28 }}>Something went wrong on our side</h1>
        <p style={{ color: '#555' }}>Your progress is safe. Please try again in a moment.</p>
        <button onClick={reset} style={{ marginTop: 24, padding: '12px 20px', borderRadius: 12, border: 0, background: '#5B4BF5', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
          Try again
        </button>
        {error.digest && <p style={{ marginTop: 24, fontFamily: 'monospace', fontSize: 12, color: '#888' }}>Reference: {error.digest}</p>}
      </body>
    </html>
  );
}
