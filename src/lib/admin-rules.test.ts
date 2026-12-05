import { describe, expect, it } from "vitest";

import { isAdminAccount, parseAdminEmails } from "@/lib/admin-rules";

const admins = parseAdminEmails(" Boss@Example.com, ,not-an-email, ops@example.com ");
const verified = new Date("2026-01-01");

describe("parseAdminEmails", () => {
  it("keeps valid addresses, lowercased and trimmed", () => {
    expect([...admins]).toEqual(["boss@example.com", "ops@example.com"]);
  });
  it("is empty when the variable is missing", () => {
    expect(parseAdminEmails(undefined).size).toBe(0);
  });
});

describe("isAdminAccount", () => {
  it("accepts a listed, confirmed, active account (any letter case)", () => {
    expect(
      isAdminAccount(
        { email: "BOSS@example.com", emailVerified: verified, suspendedAt: null },
        admins,
      ),
    ).toBe(true);
  });
  it("rejects an unconfirmed email, even when it is listed", () => {
    expect(
      isAdminAccount({ email: "boss@example.com", emailVerified: null, suspendedAt: null }, admins),
    ).toBe(false);
  });
  it("rejects suspended, unlisted and missing accounts", () => {
    expect(
      isAdminAccount(
        { email: "boss@example.com", emailVerified: verified, suspendedAt: verified },
        admins,
      ),
    ).toBe(false);
    expect(
      isAdminAccount(
        { email: "user@example.com", emailVerified: verified, suspendedAt: null },
        admins,
      ),
    ).toBe(false);
    expect(isAdminAccount(null, admins)).toBe(false);
  });
});
