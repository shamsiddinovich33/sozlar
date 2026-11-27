import { z } from "zod";

export const EXPLORE_SORTS = ["popular", "new"] as const;
export type ExploreSort = (typeof EXPLORE_SORTS)[number];

/** Parses "Kashf etish" URL search params; invalid values fall back to defaults. */
export const exploreSearchSchema = z.object({
  q: z
    .string()
    .trim()
    .max(100)
    .optional()
    .catch(undefined)
    .transform((v) => v || undefined),
  sort: z.enum(EXPLORE_SORTS).catch("popular").default("popular"),
});

export type ExploreSearch = z.infer<typeof exploreSearchSchema>;
