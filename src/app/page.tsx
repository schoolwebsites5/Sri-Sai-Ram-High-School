import { redirect } from "next/navigation";

/**
 * Fallback if a request reaches `/` without passing through `src/proxy.ts`.
 * In normal operation, `proxy.ts` rewrites `/` to `/site/[siteKey]`.
 */
export default function RootFallbackPage() {
  redirect("/site/central");
}
