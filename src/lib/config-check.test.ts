import { describe, expect, it } from "vitest";

import { checkConfig } from "@/lib/config-check";

const complete = {
  DATABASE_URL: "postgresql://x",
  AUTH_SECRET: "a".repeat(40),
  NEXT_PUBLIC_APP_URL: "https://lingrow.app",
  UPSTASH_REDIS_REST_URL: "https://redis",
  UPSTASH_REDIS_REST_TOKEN: "t",
  RESEND_API_KEY: "k",
  EMAIL_FROM: "Lingrow <noreply@lingrow.app>",
  NEXT_PUBLIC_SENTRY_DSN: "https://k@o.ingest.sentry.io/1",
  CONTACT_EMAIL: "hello@lingrow.app",
};

describe("checkConfig", () => {
  it("reports nothing for a complete production setup", () => {
    expect(checkConfig(complete)).toEqual([]);
  });

  it("flags missing essentials as errors", () => {
    const issues = checkConfig({ ...complete, DATABASE_URL: "", AUTH_SECRET: "short" });
    expect(issues.filter((i) => i.level === "error").map((i) => i.name)).toEqual([
      "DATABASE_URL",
      "AUTH_SECRET",
    ]);
  });

  it("warns about memory rate limiting, missing email and monitoring", () => {
    const names = checkConfig({
      ...complete,
      UPSTASH_REDIS_REST_TOKEN: undefined,
      RESEND_API_KEY: undefined,
      NEXT_PUBLIC_SENTRY_DSN: undefined,
    }).map((i) => i.name);
    expect(names).toEqual(["UPSTASH_REDIS_REST_URL", "RESEND_API_KEY", "NEXT_PUBLIC_SENTRY_DSN"]);
  });

  it("accepts the Vercel production URL instead of a localhost app URL", () => {
    const names = checkConfig({
      ...complete,
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      VERCEL_PROJECT_PRODUCTION_URL: "lingrow.vercel.app",
    }).map((i) => i.name);
    expect(names).toEqual([]);
  });
});
