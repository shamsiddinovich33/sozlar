const isLocal = (url: string) => /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(url);

/**
 * Public base URL for metadata, the sitemap and robots.txt: NEXT_PUBLIC_APP_URL, else the Vercel
 * production domain; a leftover localhost value is skipped in production.
 */
export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (configured && !(process.env.NODE_ENV === "production" && isLocal(configured))) {
    return configured;
  }
  if (vercel) return `https://${vercel}`;
  return configured ?? "http://localhost:3000";
}
