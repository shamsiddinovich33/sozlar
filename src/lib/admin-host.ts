/**
 * Admin subdomain (ADMIN_HOST, e.g. "admin.lingrow.uz"). When it is set, the admin panel is
 * served only there, at short paths ("/reports"), and /admin on the main site is a 404. Without
 * it the panel lives at /admin on the main site. Edge-safe and pure (used by the middleware).
 */
export type Env = Record<string, string | undefined>;

export function adminHost(env: Env = process.env): string | null {
  const value = env.ADMIN_HOST?.trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");
  return value || null;
}

export function isLocalHost(host: string): boolean {
  return /^(localhost|127\.0\.0\.1|[a-z0-9-]+\.localhost)(:\d+)?$/.test(host);
}

/** Path prefix of the panel's pages as the browser sees them: "" on the subdomain. */
export function adminBasePath(env: Env = process.env): string {
  return adminHost(env) ? "" : "/admin";
}

/** A link inside the panel, e.g. adminPath("/reports"). */
export function adminPath(path: string, env: Env = process.env): string {
  const base = adminBasePath(env);
  if (path === "/") return base || "/";
  return `${base}${path}`;
}

/** Link from the main app to the panel. */
export function adminEntryUrl(env: Env = process.env): string {
  const host = adminHost(env);
  if (!host) return "/admin";
  return `${isLocalHost(host) ? "http" : "https"}://${host}/`;
}

/** ADMIN_ALLOWED_IPS (comma-separated); empty means any address may open the panel. */
export function isAdminIpAllowed(ip: string | null, env: Env = process.env): boolean {
  const allowed = (env.ADMIN_ALLOWED_IPS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return allowed.length === 0 || (!!ip && allowed.includes(ip));
}

export function isAdminPath(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

/** Sign-in related pages that also work on the admin subdomain. */
const AUTH_PATHS = [
  "/login",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/session-ended",
];

export type AdminHostRoute =
  | { kind: "rewrite"; path: string }
  | { kind: "redirect"; path: string }
  | { kind: "login" }
  | { kind: "pass" };

/** What the middleware does with a request on the admin subdomain. */
export function routeOnAdminHost(pathname: string, signedIn: boolean): AdminHostRoute {
  // Canonical short URLs: /admin/reports → /reports
  if (isAdminPath(pathname)) return { kind: "redirect", path: pathname.slice(6) || "/" };
  if (AUTH_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return signedIn && pathname === "/login" ? { kind: "redirect", path: "/" } : { kind: "pass" };
  }
  if (!signedIn) return { kind: "login" };
  // Everything else is a panel page (unknown paths end in the panel's 404).
  return { kind: "rewrite", path: `/admin${pathname === "/" ? "" : pathname}` };
}

/** True when `host` (the request's Host header) is the admin subdomain. */
export function isAdminHostname(host: string | null | undefined, env: Env = process.env): boolean {
  const panelHost = adminHost(env);
  return !!panelHost && !!host && host.toLowerCase() === panelHost;
}

/** Where to go after signing in on the admin subdomain: a panel path, never another origin. */
export function safeAdminRedirect(target: string | null | undefined): string {
  if (!target) return "/";
  try {
    const url = new URL(target, "http://local.invalid");
    const path = `${url.pathname}${url.search}`;
    if (url.origin !== "http://local.invalid" || !path.startsWith("/") || path.startsWith("//")) {
      return "/";
    }
    if (AUTH_PATHS.some((p) => url.pathname === p || url.pathname.startsWith(`${p}/`))) return "/";
    return path;
  } catch {
    return "/";
  }
}
