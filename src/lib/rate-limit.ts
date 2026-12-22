/**
 * WARNING — DEV-ONLY IN-MEMORY RATE LIMITER.
 *
 * This sliding-window Map works only inside a single Node.js process and resets
 * on cold starts / deployments. Before going live on serverless or multi-region
 * hosting, replace this check with a shared store such as Upstash Redis,
 * Supabase Postgres RPC rate limiting, or an edge firewall rule (see DEPLOYMENT.md).
 */

interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 6;
const MAX_KEYS = 2000;

export function checkEnquiryRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const cutoff = now - WINDOW_MS;

  if (buckets.size > MAX_KEYS) {
    for (const [k, entry] of buckets.entries()) {
      const kept = entry.timestamps.filter((t) => t > cutoff);
      if (kept.length === 0) buckets.delete(k);
      else entry.timestamps = kept;
    }
  }

  const entry = buckets.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => t > cutoff);

  if (entry.timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000));
    buckets.set(key, entry);
    return { allowed: false, retryAfterSeconds };
  }

  entry.timestamps.push(now);
  buckets.set(key, entry);
  return { allowed: true, retryAfterSeconds: 0 };
}
