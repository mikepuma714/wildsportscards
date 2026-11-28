import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "drive.google.com" },
      // Photos uploaded to a Stripe product (Dashboard image field).
      { protocol: "https", hostname: "files.stripe.com" },
      // Photos served from this site's own /public/cards folder and referenced by absolute URL in Stripe.
      { protocol: "https", hostname: "wildsportscards.vercel.app" },
      ...(process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://")
        ? [{ protocol: "https" as const, hostname: new URL(process.env.NEXT_PUBLIC_SITE_URL).hostname }]
        : []),
    ],
  },
  async redirects() {
    return [
      { source: "/sports/football", destination: "/nfl", permanent: true },
      { source: "/sports/baseball", destination: "/mlb", permanent: true },
      { source: "/sports/:sport(basketball|hockey|soccer)", destination: "/shop", permanent: true },
    ];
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
