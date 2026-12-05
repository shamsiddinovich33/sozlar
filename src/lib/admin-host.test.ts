import { describe, expect, it } from "vitest";

import {
  adminEntryUrl,
  adminHost,
  isAdminHostname,
  safeAdminRedirect,
  adminPath,
  isAdminIpAllowed,
  routeOnAdminHost,
} from "@/lib/admin-host";

describe("adminHost", () => {
  it("normalizes the configured host", () => {
    expect(adminHost({ ADMIN_HOST: " https://Admin.Lingrow.uz/ " })).toBe("admin.lingrow.uz");
    expect(adminHost({})).toBeNull();
  });
});

describe("links", () => {
  it("uses short paths on the subdomain and /admin without it", () => {
    expect(adminPath("/reports", { ADMIN_HOST: "admin.lingrow.uz" })).toBe("/reports");
    expect(adminPath("/", { ADMIN_HOST: "admin.lingrow.uz" })).toBe("/");
    expect(adminPath("/reports", {})).toBe("/admin/reports");
    expect(adminPath("/", {})).toBe("/admin");
  });
  it("links from the app to the panel", () => {
    expect(adminEntryUrl({ ADMIN_HOST: "admin.lingrow.uz" })).toBe("https://admin.lingrow.uz/");
    expect(adminEntryUrl({ ADMIN_HOST: "admin.localhost:3000" })).toBe(
      "http://admin.localhost:3000/",
    );
    expect(adminEntryUrl({})).toBe("/admin");
  });
});

describe("isAdminIpAllowed", () => {
  it("allows everyone without a list, only listed addresses with one", () => {
    expect(isAdminIpAllowed("1.2.3.4", {})).toBe(true);
    const env = { ADMIN_ALLOWED_IPS: "1.2.3.4, 5.6.7.8" };
    expect(isAdminIpAllowed("5.6.7.8", env)).toBe(true);
    expect(isAdminIpAllowed("9.9.9.9", env)).toBe(false);
    expect(isAdminIpAllowed(null, env)).toBe(false);
  });
});

describe("routeOnAdminHost", () => {
  it("serves panel pages at short paths for signed-in users", () => {
    expect(routeOnAdminHost("/", true)).toEqual({ kind: "rewrite", path: "/admin" });
    expect(routeOnAdminHost("/users", true)).toEqual({ kind: "rewrite", path: "/admin/users" });
  });
  it("sends signed-out visitors to sign in, but lets the sign-in pages through", () => {
    expect(routeOnAdminHost("/reports", false)).toEqual({ kind: "login" });
    expect(routeOnAdminHost("/login", false)).toEqual({ kind: "pass" });
    expect(routeOnAdminHost("/reset-password/abc", false)).toEqual({ kind: "pass" });
  });
  it("redirects /admin paths and a signed-in /login to the short URLs", () => {
    expect(routeOnAdminHost("/admin/audit", true)).toEqual({ kind: "redirect", path: "/audit" });
    expect(routeOnAdminHost("/admin", false)).toEqual({ kind: "redirect", path: "/" });
    expect(routeOnAdminHost("/login", true)).toEqual({ kind: "redirect", path: "/" });
  });
});

describe("admin subdomain sign-in", () => {
  const env = { ADMIN_HOST: "admin.example.com" };

  it("recognises the admin host", () => {
    expect(isAdminHostname("Admin.Example.com", env)).toBe(true);
    expect(isAdminHostname("example.com", env)).toBe(false);
    expect(isAdminHostname("admin.example.com", {})).toBe(false);
  });

  it("keeps the post-login redirect on the panel", () => {
    expect(safeAdminRedirect(undefined)).toBe("/");
    expect(safeAdminRedirect("/reports?status=open")).toBe("/reports?status=open");
    expect(safeAdminRedirect("https://evil.example/x")).toBe("/");
    expect(safeAdminRedirect("//evil.example")).toBe("/");
    expect(safeAdminRedirect("/login")).toBe("/");
  });
});
