import * as Sentry from '@sentry/nextjs';

// Error and performance monitoring. Inactive unless NEXT_PUBLIC_SENTRY_DSN is set.
export async function register() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) return;
  Sentry.init({
    dsn,
    environment: process.env.VERCEL_ENV || process.env.NODE_ENV,
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
    enableLogs: true,
    // Learners' emails, IPs and pasted text stay out of Sentry.
    sendDefaultPii: false,
  });
}

export const onRequestError = Sentry.captureRequestError;
