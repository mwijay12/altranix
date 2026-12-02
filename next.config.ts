import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "altra.tanzaniareach.com" },
      { protocol: "https", hostname: "altraware-technology.vercel.app" },
    ],
  },
};

export default nextConfig;
