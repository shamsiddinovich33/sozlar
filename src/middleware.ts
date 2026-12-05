import NextAuth from "next-auth";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

import {
  adminHost,
  isAdminIpAllowed,
  isAdminPath,
  isLocalHost,
  routeOnAdminHost,
} from "@/lib/admin-host";
import { authConfig, routeOnMainSite } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

/**
 * Rewrites resolve against `req.url`, the URL Next.js itself received (another origin would be
 * proxied as an external request; nextUrl carries the Host header instead). Auth.js swaps the
 * request URL for AUTH_URL, so this uses the original request.
 */
function rewriteTo(req: NextRequest, path: string, search = ""): URL {
  return new URL(`${path}${search}`, req.url);
}

/** Any path that does not exist, so Next renders its 404 page with status 404. */
const NOT_FOUND_PATH = "/_not-found-admin";

/**
 * The host the browser asked for. Auth.js rewrites the request URL to AUTH_URL, so the Host
 * header (not nextUrl) tells the main site and the admin subdomain apart.
 */
function requestHost(req: NextRequest): string {
  // Only Host: a client-supplied X-Forwarded-Host must not switch a request to the panel.
  return (req.headers.get("host") ?? "").toLowerCase();
}

function urlOn(req: NextRequest, host: string, path: string): URL {
  const proto =
    req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ??
    (isLocalHost(host) ? "http" : "https");
  return new URL(path, `${proto}://${host}`);
}

function clientIp(req: NextRequest): string | null {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    null
  );
}

/** Extra protection for every admin subdomain response. */
function withAdminHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

function routeRequest(req: NextRequest, signedIn: boolean): NextResponse {
  const host = requestHost(req);
  const panelHost = adminHost();
  const { pathname, search } = req.nextUrl;

  if (panelHost && host === panelHost) {
    if (!isAdminIpAllowed(clientIp(req))) {
      return withAdminHeaders(NextResponse.rewrite(rewriteTo(req, NOT_FOUND_PATH)));
    }
    const route = routeOnAdminHost(pathname, signedIn);
    switch (route.kind) {
      case "pass":
        return withAdminHeaders(NextResponse.next());
      case "redirect":
        return withAdminHeaders(NextResponse.redirect(urlOn(req, host, route.path)));
      case "login": {
        const login = urlOn(req, host, "/login");
        login.searchParams.set("callbackUrl", `${pathname}${search}`);
        return withAdminHeaders(NextResponse.redirect(login));
      }
      case "rewrite":
        return withAdminHeaders(NextResponse.rewrite(rewriteTo(req, route.path, search)));
    }
  }

  // With a subdomain, the main site has no admin panel at all.
  if (panelHost && isAdminPath(pathname)) {
    return NextResponse.rewrite(rewriteTo(req, NOT_FOUND_PATH));
  }

  const route = routeOnMainSite(pathname, signedIn);
  if (route.kind === "login") {
    const login = urlOn(req, host, "/login");
    login.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(login);
  }
  if (route.kind === "redirect") return NextResponse.redirect(urlOn(req, host, route.path));
  return NextResponse.next();
}

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  // The original request is kept for routing; Auth.js only supplies the session.
  const withSession = auth((authReq) => routeRequest(req, !!authReq.auth?.user));
  return (withSession as unknown as (r: NextRequest, e: NextFetchEvent) => Promise<Response>)(
    req,
    event,
  );
}

export const config = {
  // Skip API routes, Next internals and static files.
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:png|jpg|jpeg|svg|webp|ico)$).*)",
  ],
};
