import * as Sentry from '@sentry/nextjs';

// Error and performance monitoring. Inactive unless NEXT_PUBLIC_SENTRY_DSN is set.
export async function register() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) return;
  const isNode = process.env.NEXT_RUNTIME === 'nodejs';
  Sentry.init({
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV,
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
    enableLogs: true,
    // Learners' emails, IPs and pasted text stay out of Sentry.
    sendDefaultPii: false,
    integrations: [
      // Our catch blocks log with console.error (Stripe webhooks, checkout, billing,
      // grading, email). This turns each of those into a Sentry issue too.
      Sentry.captureConsoleIntegration({ levels: ['error'] }),
      // Answers the browser SDK's tunnel requests (see instrumentation-client.ts),
      // so ad blockers don't hide browser errors.
      ...(isNode ? [Sentry.serveTunnelIntegration()] : []),
    ],
  });
}

export const onRequestError = Sentry.captureRequestError;
