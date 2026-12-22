import type { NextConfig } from "next";

function buildSupabaseRemotePatterns(): NonNullable<
  NonNullable<NextConfig["images"]>["remotePatterns"]
> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "school-media";

  if (!supabaseUrl) {
    return [];
  }

  try {
    const parsed = new URL(supabaseUrl);
    if (parsed.protocol !== "https:") return [];
    return [
      {
        protocol: "https",
        hostname: parsed.hostname,
        pathname: `/storage/v1/object/public/${bucket}/**`,
      },
    ];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    dangerouslyAllowSVG: false,
    remotePatterns: buildSupabaseRemotePatterns(),
  },
};

export default nextConfig;
