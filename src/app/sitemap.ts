import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { resolveSiteKeyFromHost } from "@/config/branches";

/**
 * Per-host dynamic sitemap.xml.
 * Each of the 6 domains serves only its own canonical URLs (never leaks
 * `/site/*` internal paths or sibling branch routes).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const reqHeaders = await headers();
  const host = reqHeaders.get("x-forwarded-host") ?? reqHeaders.get("host") ?? "localhost:3000";
  const protocol =
    process.env.NEXT_PUBLIC_SITE_PROTOCOL ??
    (host.includes("localhost") || host.startsWith("127.") ? "http" : "https");
  const baseUrl = `${protocol}://${host}`;
  const siteKey = resolveSiteKeyFromHost(host);
  const lastModified = new Date();

  const routes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/gallery`,
      lastModified,
      changeFrequency: "weekly",
      priority: siteKey === "central" ? 0.8 : 0.9,
    },
  ];

  return routes;
}
