import { describe, expect, it } from "vitest";

import { librarySearchSchema } from "./library";

describe("librarySearchSchema", () => {
  it("applies defaults", () => {
    expect(librarySearchSchema.parse({})).toEqual({ q: undefined, sort: "recent", tab: "mine" });
  });

  it("trims the query and keeps a valid sort and tab", () => {
    expect(librarySearchSchema.parse({ q: "  fe'llar ", sort: "az", tab: "saved" })).toEqual({
      q: "fe'llar",
      sort: "az",
      tab: "saved",
    });
  });

  it("falls back on invalid values", () => {
    expect(librarySearchSchema.parse({ q: ["a", "b"], sort: "oldest", tab: "all" })).toEqual({
      q: undefined,
      sort: "recent",
      tab: "mine",
    });
    expect(librarySearchSchema.parse({ q: "   " }).q).toBeUndefined();
  });
});
