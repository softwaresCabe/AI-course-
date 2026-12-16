import * as Sentry from '@sentry/nextjs';

// Browser error monitoring. Inactive unless NEXT_PUBLIC_SENTRY_DSN is set.
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV,
    tracesSampleRate: Number(process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
    sendDefaultPii: false,
    // Send browser events through our own server, so ad blockers don't drop them.
    tunnel: true,
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
