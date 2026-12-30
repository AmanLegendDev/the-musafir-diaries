
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },

  async redirects() {
    return [
      { source: "/blog/:path*", destination: "/blogs/:path*", permanent: true },
      { source: "/faqs", destination: "/faq", permanent: true },
      { source: "/terms", destination: "/terms-and-conditions", permanent: true },
      { source: "/sitemap", destination: "/sitemap.xml", permanent: true },
    ];
  },

  async headers() {
    return ["/under-development", "/login", "/admin/:path*", "/booking/success", "/inquiry/success"].map((source) => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }));
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
    qualities: [60, 75],
  },
};

export default nextConfig;
