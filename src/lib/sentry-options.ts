import type { BrowserOptions } from "@sentry/nextjs";

type DataCollection = NonNullable<BrowserOptions["dataCollection"]>;

/**
 * Shared Sentry settings. Only the error and its stack trace are sent: no user fields,
 * cookies, headers, request bodies (server actions can carry passwords), query strings,
 * database values or local variables.
 */
export const SENTRY_DATA_COLLECTION: DataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  databaseQueryData: false,
  stackFrameVariables: false,
};

/** Share of requests traced for performance (errors are always sent). */
export const SENTRY_TRACES_SAMPLE_RATE = 0.1;
