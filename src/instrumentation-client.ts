// Browser error monitoring (Sentry). Off until NEXT_PUBLIC_SENTRY_DSN is set; the SDK is then
// loaded on demand, so pages without monitoring don't download it.
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
if (dsn) {
  void Promise.all([import("@sentry/nextjs"), import("@/lib/sentry-options")]).then(
    ([Sentry, { SENTRY_DATA_COLLECTION, SENTRY_TRACES_SAMPLE_RATE }]) => {
      Sentry.init({
        dsn,
        environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.NODE_ENV,
        tracesSampleRate: SENTRY_TRACES_SAMPLE_RATE,
        dataCollection: SENTRY_DATA_COLLECTION,
      });
    },
  );
}
