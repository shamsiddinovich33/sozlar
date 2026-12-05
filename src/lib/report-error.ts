/**
 * Sends an error caught by an error boundary to Sentry, when monitoring is on. The SDK is
 * imported on demand so it is not part of every page.
 */
export function reportError(error: unknown): void {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
  void import("@sentry/nextjs").then((Sentry) => Sentry.captureException(error));
}
