import type { MetadataRoute } from "next";
import { headers } from "next/headers";

/**
 * Per-host dynamic robots.txt blocking internal staff/API routes.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const reqHeaders = await headers();
  const host = reqHeaders.get("x-forwarded-host") ?? reqHeaders.get("host") ?? "localhost:3000";
  const protocol =
    process.env.NEXT_PUBLIC_SITE_PROTOCOL ??
    (host.includes("localhost") || host.startsWith("127.") ? "http" : "https");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api", "/api/", "/site/"],
      },
    ],
    sitemap: `${protocol}://${host}/sitemap.xml`,
  };
}
