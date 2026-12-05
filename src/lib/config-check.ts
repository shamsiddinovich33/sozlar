/**
 * Production readiness of the environment: which optional services are configured. Only
 * names and booleans, never values.
 */
export type ConfigIssue = { level: "error" | "warning"; name: string; message: string };

type Env = Record<string, string | undefined>;

const has = (env: Env, ...names: string[]) => names.every((n) => !!env[n]?.trim());

export function checkConfig(env: Env = process.env): ConfigIssue[] {
  const issues: ConfigIssue[] = [];
  const isLocal = (v: string | undefined) => !v || /localhost|127\.0\.0\.1/.test(v);

  if (!has(env, "DATABASE_URL")) {
    issues.push({
      level: "error",
      name: "DATABASE_URL",
      message: "The database is not configured.",
    });
  }
  if (!has(env, "AUTH_SECRET") || (env.AUTH_SECRET?.length ?? 0) < 32) {
    issues.push({
      level: "error",
      name: "AUTH_SECRET",
      message: "Missing or shorter than 32 characters; sessions are not secure.",
    });
  }
  if (isLocal(env.NEXT_PUBLIC_APP_URL) && !env.VERCEL_PROJECT_PRODUCTION_URL) {
    issues.push({
      level: "warning",
      name: "NEXT_PUBLIC_APP_URL",
      message: "Not set to the public site URL; email links and SEO URLs may be wrong.",
    });
  }
  if (!has(env, "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN")) {
    issues.push({
      level: "warning",
      name: "UPSTASH_REDIS_REST_URL",
      message:
        "Rate limiting falls back to memory, which serverless instances do not share: brute-force protection is weak.",
    });
  }
  if (!has(env, "RESEND_API_KEY")) {
    issues.push({
      level: "warning",
      name: "RESEND_API_KEY",
      message: "Emails are off: no password reset and no email confirmation.",
    });
  } else if (!has(env, "EMAIL_FROM")) {
    issues.push({
      level: "warning",
      name: "EMAIL_FROM",
      message: "Using Resend's test sender, which only delivers to your own Resend address.",
    });
  }
  if (!has(env, "NEXT_PUBLIC_SENTRY_DSN")) {
    issues.push({
      level: "warning",
      name: "NEXT_PUBLIC_SENTRY_DSN",
      message: "Error monitoring is off; production errors are only in the server logs.",
    });
  }
  if (!has(env, "CONTACT_EMAIL")) {
    issues.push({
      level: "warning",
      name: "CONTACT_EMAIL",
      message: "The privacy policy and terms have no contact email.",
    });
  }
  return issues;
}

/** Logs the issues once at server start (production only). */
export function logConfigIssues(env: Env = process.env): void {
  const issues = checkConfig(env);
  if (issues.length === 0) return;
  const lines = issues.map((i) => `  [${i.level}] ${i.name}: ${i.message}`);
  console.warn(`[config] Production configuration needs attention:\n${lines.join("\n")}`);
}
