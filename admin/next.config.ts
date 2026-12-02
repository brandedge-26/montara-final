import type { NextConfig } from "next";

// Derives a next/image remotePattern from a same-shaped env URL instead of
// hardcoding a dev host — so this keeps working once NEXT_PUBLIC_STOREFRONT_URL
// / NEXT_PUBLIC_API_URL point at real production domains, with no code change.
function patternFor(envUrl: string | undefined, fallback: string) {
  const url = new URL(envUrl || fallback);
  return {
    protocol: url.protocol.replace(":", "") as "http" | "https",
    hostname: url.hostname,
    ...(url.port && { port: url.port }),
  };
}

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      // Static-catalog product images live on the storefront's own server.
      patternFor(process.env.NEXT_PUBLIC_STOREFRONT_URL, "http://localhost:3000"),
      // Admin-managed catalog images uploaded to the backend's local disk in
      // dev before the Cloudinary migration — safe to keep for old data.
      patternFor(process.env.NEXT_PUBLIC_API_URL, "http://localhost:8000"),
      // Admin-managed catalog images, uploaded to Cloudinary.
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
