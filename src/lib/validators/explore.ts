import { z } from "zod";
import { SET_LANGUAGES } from "@/lib/set-languages";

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
  /** Optional language filters (term side, definition side) */
  term: z.enum(SET_LANGUAGES).optional().catch(undefined),
  def: z.enum(SET_LANGUAGES).optional().catch(undefined),
});

export type ExploreSearch = z.infer<typeof exploreSearchSchema>;
