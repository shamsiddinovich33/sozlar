import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Source maps are uploaded to Sentry only when SENTRY_AUTH_TOKEN (and org/project) are set.
export default withSentryConfig(withNextIntl(nextConfig), {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
  telemetry: false,
  // No managed tunnel: on Vercel it would generate an untyped app/sentry-tunnel/route.js that
  // fails the type check, and errors are sent straight to Sentry anyway.
  tunnelRoute: false,
  // The client SDK is loaded lazily (src/instrumentation-client.ts), without navigation tracing.
  suppressOnRouterTransitionStartWarning: true,
});
