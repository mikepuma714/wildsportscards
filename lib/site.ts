export const site = {
  name: "Wild Sports Cards",
  legalName: "Wild Sports Cards LLC",
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000")
  ).replace(/\/$/, ""),
  tagline: "Untamed hits. Honest grades. Fast shipping.",
  description:
    "Wild Sports Cards is an online sports card shop selling graded and raw baseball, basketball, football, hockey, and soccer cards — rookies, autographs, numbered parallels, and PSA, BGS, and SGC slabs, photographed front and back and shipped fast in secure packaging.",
  email: "hello@wildsportscards.com",
  phone: "",
  logo: "/logo.jpg",
  foundingYear: 2026,
  social: {
    instagram: "https://instagram.com/wildsportscards",
    x: "https://x.com/wildsportscards",
    youtube: "https://youtube.com/@wildsportscards",
    tiktok: "https://tiktok.com/@wildsportscards",
  },
  shipping: {
    currency: "USD",
    freeThreshold: 100,
    standardRate: 5.99,
    priorityRate: 14.99,
    handlingDays: "1–2 business days",
    countries: ["US", "CA"] as const,
  },
  returns: {
    days: 14,
  },
} as const;

export function absoluteUrl(path = "/") {
  if (path.startsWith("http")) return path;
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}
