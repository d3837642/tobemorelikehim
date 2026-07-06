import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/** Internal route namespace — never expose this path when ADMIN_PATH is customized. */
export const INTERNAL_ADMIN_PATH = "scriptorium";

const CSP_BASE = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
] as const;

function buildCsp(): string {
  const directives: string[] = [...CSP_BASE];
  // Only upgrade to HTTPS in production. On local HTTP (e.g. phone at 192.168.x.x:3000)
  // this directive breaks CSS/JS/font loading because nothing is serving TLS.
  if (process.env.NODE_ENV === "production") {
    directives.push("upgrade-insecure-requests");
  }
  return directives.join("; ");
}

export function securityHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Security-Policy": buildCsp(),
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy":
      "camera=(), microphone=(), geolocation=(), interest-cohort=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
  };

  if (process.env.NODE_ENV === "production") {
    headers["Strict-Transport-Security"] =
      "max-age=63072000; includeSubDomains; preload";
  }

  return headers;
}

export function withSecurityHeaders(response: NextResponse): NextResponse {
  const headers = securityHeaders();
  for (const [key, value] of Object.entries(headers)) {
    response.headers.set(key, value);
  }
  return response;
}

function getConfiguredAdminPath(): string {
  return process.env.ADMIN_PATH ?? INTERNAL_ADMIN_PATH;
}

export function middleware(request: NextRequest) {
  const adminPath = getConfiguredAdminPath();
  const { pathname } = request.nextUrl;

  if (adminPath !== INTERNAL_ADMIN_PATH) {
    if (
      pathname === `/${INTERNAL_ADMIN_PATH}` ||
      pathname.startsWith(`/${INTERNAL_ADMIN_PATH}/`) ||
      pathname.startsWith(`/api/${INTERNAL_ADMIN_PATH}/`)
    ) {
      return withSecurityHeaders(
        new NextResponse("Not Found", { status: 404 }),
      );
    }

    if (
      pathname === `/${adminPath}` ||
      pathname.startsWith(`/${adminPath}/`)
    ) {
      const rewritten = pathname.replace(
        `/${adminPath}`,
        `/${INTERNAL_ADMIN_PATH}`,
      );
      return withSecurityHeaders(
        NextResponse.rewrite(new URL(rewritten, request.url)),
      );
    }

    if (pathname.startsWith(`/api/${adminPath}/`)) {
      const rewritten = pathname.replace(
        `/api/${adminPath}`,
        `/api/${INTERNAL_ADMIN_PATH}`,
      );
      return withSecurityHeaders(
        NextResponse.rewrite(new URL(rewritten, request.url)),
      );
    }
  }

  return withSecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|icons|fonts|manifest.webmanifest|sw.js).*)",
  ],
};
