import type { MetadataRoute } from "next";

import { LEGAL_UPDATED } from "@/lib/legal";
import { siteUrl } from "@/lib/site-url";

/**
 * Public pages only: sets and Explore need an account, so their URLs would only lead search
 * engines to the sign-in page.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/register`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/login`, changeFrequency: "monthly", priority: 0.5 },
    {
      url: `${base}/privacy`,
      lastModified: LEGAL_UPDATED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    { url: `${base}/terms`, lastModified: LEGAL_UPDATED, changeFrequency: "yearly", priority: 0.3 },
  ];
}
