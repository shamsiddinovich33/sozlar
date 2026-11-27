import { describe, expect, it } from "vitest";

import { canCopySet, canSaveSet, decideSetAccess } from "./set-access";

describe("decideSetAccess", () => {
  const owner = "owner";
  it("always allows the owner", () => {
    for (const visibility of ["PUBLIC", "PASSWORD", "PRIVATE"] as const) {
      expect(decideSetAccess({ ownerId: owner, visibility }, owner, false)).toBe("allow");
    }
  });

  it("applies visibility for other users", () => {
    expect(decideSetAccess({ ownerId: owner, visibility: "PUBLIC" }, "u", false)).toBe("allow");
    expect(decideSetAccess({ ownerId: owner, visibility: "PRIVATE" }, "u", true)).toBe("not_found");
    expect(decideSetAccess({ ownerId: owner, visibility: "PASSWORD" }, "u", false)).toBe(
      "needs_password",
    );
    expect(decideSetAccess({ ownerId: owner, visibility: "PASSWORD" }, "u", true)).toBe("allow");
  });

  it("allows group members to see any set shared with their group", () => {
    expect(decideSetAccess({ ownerId: owner, visibility: "PRIVATE" }, "u", false, true)).toBe(
      "allow",
    );
    expect(decideSetAccess({ ownerId: owner, visibility: "PASSWORD" }, "u", false, true)).toBe(
      "allow",
    );
  });
});

describe("canSaveSet / canCopySet", () => {
  const owner = "owner";
  const me = "me";
  const set = (visibility: "PUBLIC" | "PASSWORD" | "PRIVATE", allowCopy = false) => ({
    ownerId: owner,
    visibility,
    allowCopy,
  });

  it("saves only other people's sets that the viewer can open", () => {
    expect(canSaveSet(set("PUBLIC"), me, "allow")).toBe(true);
    expect(canSaveSet(set("PUBLIC"), owner, "allow")).toBe(false);
    expect(canSaveSet(set("PASSWORD"), me, "needs_password")).toBe(false);
    expect(canSaveSet(set("PRIVATE"), me, "not_found")).toBe(false);
  });

  it("copies public sets, and others only with the owner's permission", () => {
    expect(canCopySet(set("PUBLIC"), me, "allow")).toBe(true);
    expect(canCopySet(set("PASSWORD"), me, "allow")).toBe(false);
    expect(canCopySet(set("PASSWORD", true), me, "allow")).toBe(true);
    expect(canCopySet(set("PASSWORD", true), me, "needs_password")).toBe(false);
    // A private set opened through a study group
    expect(canCopySet(set("PRIVATE"), me, "allow")).toBe(false);
    expect(canCopySet(set("PRIVATE", true), me, "allow")).toBe(true);
    expect(canCopySet(set("PRIVATE", true), me, "not_found")).toBe(false);
  });

  it("lets the owner duplicate any of their sets", () => {
    for (const visibility of ["PUBLIC", "PASSWORD", "PRIVATE"] as const) {
      expect(canCopySet(set(visibility), owner, "allow")).toBe(true);
    }
  });
});
