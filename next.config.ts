import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep firebase-admin out of the bundler so Vercel serverless functions
  // trace/load its node_modules correctly. Without this, API routes that
  // import the Admin SDK (e.g. /api/admin/auth) can crash at invocation
  // time on Vercel with an empty 500 (FUNCTION_INVOCATION_FAILED) even
  // though the same build runs fine under `next start` locally.
  serverExternalPackages: ["firebase-admin"],
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "altra.tanzaniareach.com" },
      { protocol: "https", hostname: "altraware-technology.vercel.app" },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
