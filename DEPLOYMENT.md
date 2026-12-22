# Deployment & Security Hardening Notes

## 1. Framework & Security Patches
- Pinned to **`next@16.5.3`** and **`eslint-config-next@16.5.3`** (released 2026-12-17, superseding `16.5.2` from 2026-12-15 and including the December 15, 2026 security patches).
- `next.config.ts` scopes `images.remotePatterns` strictly to your configured `NEXT_PUBLIC_SUPABASE_URL` hostname and `/storage/v1/object/public/<bucket>/**` path (zero `**.supabase.co` wildcard), with `dangerouslyAllowSVG: false` and `unoptimized: true`.

## 2. Environment Variables (Current Supabase API Key Format)
```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=school-media
NEXT_PUBLIC_SHOW_DEV_SWITCHER=false
NEXT_PUBLIC_SITE_PROTOCOL=https
```
- `SUPABASE_SECRET_KEY` is guarded by `import "server-only"` inside `src/lib/supabase/server.ts` and `src/lib/supabase/admin-auth.ts`.
- Keep `NEXT_PUBLIC_SHOW_DEV_SWITCHER=false` (or unset) in production. This hides the preview switcher bar **and** makes `src/proxy.ts` return `404` for direct `/site/*` requests so one branch domain cannot serve another branch's path.

## 3. Supabase Migrations & RBAC Setup
Run migrations in order in the Supabase SQL Editor:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_branch_rbac_and_grants.sql`

Assign staff roles strictly in **`app_metadata`** (NEVER `user_metadata`):
- **Super Admin** (all 5 branches + toggle `show_on_central` + central notices):
  ```json
  { "role": "super_admin" }
  ```
- **Branch Admin** (scoped strictly to one campus + Storage folder `{branch_slug}/...`):
  ```json
  { "role": "branch_admin", "branch_slug": "krishnanagar" }
  ```
Valid `branch_slug` values: `krishnanagar`, `venkatagiri`, `nbtnagar`, `gayatrinagar`, `kondapur`.

## 4. Production Rate Limiting (Replace Dev In-Memory Limiter)
`src/lib/rate-limit.ts` uses an **in-memory `Map`**, which is suitable **only for local development** or a single long-lived Node process. Before production launch on Vercel/serverless/multi-region hosting, swap `checkEnquiryRateLimit()` for one of:
- **Upstash Redis** (`@upstash/ratelimit` sliding window on IP hash)
- **Supabase Postgres RPC** storing hashed IP request buckets in a private table
- **Platform edge / WAF rate limit rule** (Cloudflare / Vercel Firewall) on `POST /api/enquiries`

## 5. Swapping Local Hosts to Production Domains
Update the `hosts` arrays in `src/config/branches.ts` once DNS CNAME/A records point all 6 domains to the deployment. Canonical URLs, JSON-LD, `sitemap.xml`, `robots.txt`, and `src/proxy.ts` routing all read from that single file.
