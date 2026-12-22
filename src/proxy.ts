import { NextResponse, type NextRequest } from "next/server";
import { resolveSiteKeyFromHost } from "@/config/branches";

/**
 * Process-scoped secret token attached ONLY to internal host-header rewrites
 * performed by `proxy.ts`. Cannot be guessed by external clients.
 * (Next.js 16 `proxy.ts` runs on the Node.js runtime.)
 */
const INTERNAL_REWRITE_TOKEN = crypto.randomUUID();
const INTERNAL_HEADER = "x-ssrhs-internal-rewrite";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const allowDirectPreview =
    process.env.NODE_ENV !== "production" ||
    process.env.NEXT_PUBLIC_SHOW_DEV_SWITCHER === "true";

  // Allow our own internal rewrite through without blocking it
  if (request.headers.get(INTERNAL_HEADER) === INTERNAL_REWRITE_TOKEN) {
    return NextResponse.next();
  }

  // Block direct external `/site/*` access on production hostnames
  if (pathname.startsWith("/site/") || pathname === "/site") {
    if (!allowDirectPreview) {
      return new NextResponse("Not Found", { status: 404 });
    }
    return NextResponse.next();
  }

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/admin") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  ) {
    return NextResponse.next();
  }

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const siteKey = resolveSiteKeyFromHost(host);

  const rewrittenUrl = request.nextUrl.clone();
  rewrittenUrl.pathname = pathname === "/" ? `/site/${siteKey}` : `/site/${siteKey}${pathname}`;

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(INTERNAL_HEADER, INTERNAL_REWRITE_TOKEN);

  const response = NextResponse.rewrite(rewrittenUrl, {
    request: { headers: requestHeaders },
  });
  response.headers.set("x-ssrhs-site-key", siteKey);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
