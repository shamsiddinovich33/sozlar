import * as Sentry from "@sentry/nextjs";

import { SENTRY_DATA_COLLECTION, SENTRY_TRACES_SAMPLE_RATE } from "@/lib/sentry-options";

/**
 * Error monitoring on the server and edge (Sentry). Off until NEXT_PUBLIC_SENTRY_DSN is set.
 * Only errors and stack traces are sent (see SENTRY_DATA_COLLECTION).
 */
export async function register() {
  // Point out missing production settings once, when the server starts.
  if (
    process.env.NEXT_RUNTIME === "nodejs" &&
    process.env.NODE_ENV === "production" &&
    !process.env.CI
  ) {
    const { logConfigIssues } = await import("@/lib/config-check");
    logConfigIssues();
  }
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) return;
  Sentry.init({
    dsn,
    environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
    tracesSampleRate: SENTRY_TRACES_SAMPLE_RATE,
    dataCollection: SENTRY_DATA_COLLECTION,
  });
}

/** Errors thrown while rendering or in server actions / route handlers. */
export const onRequestError = Sentry.captureRequestError;
