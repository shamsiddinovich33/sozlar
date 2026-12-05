import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site-url";

/** Crawl the public pages; keep the signed-in app, APIs and one-time links out. */
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/dashboard",
        "/library",
        "/explore",
        "/groups",
        "/profile",
        "/settings",
        "/admin",
        "/sets/",
        "/reset-password/",
        "/verify-email/",
        "/forgot-password",
        "/session-ended",
      ],
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
