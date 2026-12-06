import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // firebase-admin -> jwks-rsa (CommonJS) -> jose (ESM-only entry).
  // When Turbopack externalizes these packages, Node must require() the
  // ESM jose build at runtime, which fails with ERR_REQUIRE_ESM on
  // Vercel's Node runtime and kills every firebase-admin route with an
  // empty 500 (reproduced locally with --no-experimental-require-module).
  // Transpiling bundles them into server chunks so no runtime
  // require(esm) is ever needed. (serverExternalPackages caused the
  // explicit external load that surfaced this error.)
  transpilePackages: ["firebase-admin", "jwks-rsa", "jose"],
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
