import { describe, expect, it } from "vitest";

import { exploreSearchSchema } from "./explore";

describe("exploreSearchSchema", () => {
  it("applies defaults and falls back on invalid values", () => {
    expect(exploreSearchSchema.parse({})).toEqual({ q: undefined, sort: "popular" });
    expect(exploreSearchSchema.parse({ q: [" a "], sort: "best", term: "xx" })).toEqual({
      q: undefined,
      sort: "popular",
      term: undefined,
    });
  });
  it("keeps valid language filters", () => {
    expect(exploreSearchSchema.parse({ term: "en", def: "ru" })).toMatchObject({
      term: "en",
      def: "ru",
    });
  });

  it("keeps a trimmed query and a valid sort", () => {
    expect(exploreSearchSchema.parse({ q: "  travel ", sort: "new" })).toEqual({
      q: "travel",
      sort: "new",
    });
  });
});
