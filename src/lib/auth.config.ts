import type { NextAuthConfig } from "next-auth";

/** Route prefixes that require an authenticated user. */
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/library",
  "/explore",
  "/profile",
  "/settings",
  "/admin",
  "/sets",
  "/groups",
];
/** Routes a signed-in user should not see (redirected to the dashboard). */
const GUEST_ONLY_ROUTES = ["/", "/login", "/register"];

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export type MainSiteRoute =
  { kind: "pass" } | { kind: "login" } | { kind: "redirect"; path: string };

/** Access rules of the main site (used by the middleware). */
export function routeOnMainSite(pathname: string, signedIn: boolean): MainSiteRoute {
  if (isProtectedPath(pathname)) return signedIn ? { kind: "pass" } : { kind: "login" };
  if (signedIn && GUEST_ONLY_ROUTES.includes(pathname))
    return { kind: "redirect", path: "/dashboard" };
  return { kind: "pass" };
}

/**
 * Edge-safe Auth.js config (no Prisma, no bcrypt).
 * Used by middleware; extended with providers + adapter in `src/lib/auth.ts`.
 */
export const authConfig = {
  pages: { signIn: "/login", error: "/login" },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    session({ session, token }) {
      if (token.id) session.user.id = token.id;
      session.user.username = token.username ?? null;
      session.user.locale = token.locale ?? null;
      return session;
    },
  },
} satisfies NextAuthConfig;
